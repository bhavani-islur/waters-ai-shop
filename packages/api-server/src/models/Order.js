const { pool } = require('../config/database');

class Order {

  // Create a new order from a user's cart
  static async create(userId, shippingAddress) {
    const client = await pool.connect();

    try {
      await client.query('BEGIN');

      // Get cart items with current prices and stock
      const cartQuery = `
        SELECT ci.product_id, ci.quantity, p.price, p.stock_quantity, p.name
        FROM cart_items ci
        JOIN products p ON ci.product_id = p.id
        WHERE ci.user_id = $1 AND p.stock_quantity >= 0
        FOR UPDATE
      `;
      const cartResult = await client.query(cartQuery, [userId]);

      if (cartResult.rows.length === 0) {
        throw new Error('Cart is empty');
      }

      // Verify stock availability
      for (const item of cartResult.rows) {
        if (item.quantity > item.stock_quantity) {
          throw new Error(`Not enough stock for ${item.name}. Available: ${item.stock_quantity}`);
        }
      }

      // Calculate total amount
      const totalAmount = cartResult.rows.reduce(
        (sum, item) => sum + parseFloat(item.price) * item.quantity,
        0
      );

      // Insert into orders table
      const orderQuery = `
        INSERT INTO orders (user_id, total_amount, shipping_address)
        VALUES ($1, $2, $3)
        RETURNING *
      `;
      const orderResult = await client.query(orderQuery, [
        userId,
        totalAmount,
        shippingAddress
      ]);
      const order = orderResult.rows[0];

      // Insert order items and update product stock
      for (const item of cartResult.rows) {
        // Insert into order_items
        const orderItemQuery = `
          INSERT INTO order_items (order_id, product_id, quantity, price)
          VALUES ($1, $2, $3, $4)
        `;
        await client.query(orderItemQuery, [
          order.id,
          item.product_id,
          item.quantity,
          item.price
        ]);

        // Update product stock
        const updateStockQuery = `
          UPDATE products
          SET stock_quantity = stock_quantity - $1
          WHERE id = $2
        `;
        await client.query(updateStockQuery, [item.quantity, item.product_id]);
      }

      // Clear user's cart
      await client.query('DELETE FROM cart_items WHERE user_id = $1', [userId]);

      await client.query('COMMIT');
      return order;

    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  // Get all orders for a user
  static async getUserOrders(userId, limit = 10, offset = 0) {
    const query = `
      SELECT
        o.*,
        COUNT(oi.id) AS item_count
      FROM orders o
      LEFT JOIN order_items oi ON o.id = oi.order_id
      WHERE o.user_id = $1
      GROUP BY o.id
      ORDER BY o.created_at DESC
      LIMIT $2 OFFSET $3
    `;
    const result = await pool.query(query, [userId, limit, offset]);
    return result.rows;
  }

  // Get details of a single order
  static async getOrderDetails(orderId, userId = null) {
    const query = `
      SELECT
        o.*,
        u.username,
        u.email
      FROM orders o
      JOIN users u ON o.user_id = u.id
      WHERE o.id = $1 ${userId ? 'AND o.user_id = $2' : ''}
    `;
    const params = userId ? [orderId, userId] : [orderId];
    const orderResult = await pool.query(query, params);

    if (orderResult.rows.length === 0) return null;

    const order = orderResult.rows[0];

    // Get items for this order
    const itemsQuery = `
      SELECT
        oi.*,
        p.name,
        p.description,
        p.price,
        p.category,
        p.stock_quantity,
        p.created_at AS product_created_at
      FROM order_items oi
      JOIN products p ON oi.product_id = p.id
      WHERE oi.order_id = $1
      ORDER BY oi.id
    `;
    const itemsResult = await pool.query(itemsQuery, [orderId]);
    order.items = itemsResult.rows;

    return order;
  }

  // Update order status
  static async updateStatus(orderId, status) {
    const query = `
      UPDATE orders
      SET status = $2, updated_at = CURRENT_TIMESTAMP
      WHERE id = $1
      RETURNING *
    `;
    const result = await pool.query(query, [orderId, status]);
    return result.rows[0];
  }

  // Get all orders (admin) with pagination
  static async getAllOrders(limit = 50, offset = 0) {
    const query = `
      SELECT
        o.*,
        u.username,
        u.email,
        (SELECT COUNT(*) FROM order_items oi WHERE oi.order_id = o.id) AS item_count
      FROM orders o
      JOIN users u ON o.user_id = u.id
      ORDER BY o.created_at DESC
      LIMIT $1 OFFSET $2
    `;
    const result = await pool.query(query, [limit, offset]);
    return result.rows;
  }
}

module.exports = Order;
