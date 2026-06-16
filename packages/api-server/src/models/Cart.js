const { pool } = require('../config/database');

class Cart {
  // Get all cart items for a user
  static async getCartItems(userId) {
    const query = `
      SELECT
        ci.id,
        ci.quantity,
        ci.added_at,
        p.id as product_id,
        p.name,
        p.description,
        p.price,
        
        p.stock_quantity,
        (ci.quantity * p.price) as subtotal
      FROM cart_items ci
      JOIN products p ON ci.product_id = p.id
      WHERE ci.user_id = $1 
      ORDER BY ci.added_at DESC
    `;
    const result = await pool.query(query, [userId]);
    return result.rows;
  }

 
  static async addToCart(userId, productId, quantity = 1) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const productQuery = `
        SELECT stock_quantity
        FROM products
        WHERE id = $1
        FOR UPDATE
      `;
      const productResult = await client.query(productQuery, [productId]);
      if (productResult.rows.length === 0) throw new Error('Product not found');

      const availableStock = productResult.rows[0].stock_quantity;

      // Check if item already exists in cart
      const existingQuery = `
        SELECT quantity
        FROM cart_items
        WHERE user_id = $1 AND product_id = $2
      `;
      const existingResult = await client.query(existingQuery, [userId, productId]);

      if (existingResult.rows.length > 0) {
        // Update existing cart item
        const currentQuantity = existingResult.rows[0].quantity;
        const newQuantity = currentQuantity + quantity;

        if (newQuantity > availableStock) throw new Error('Not enough stock available');

        const updateQuery = `
          UPDATE cart_items
          SET quantity = $3, updated_at = CURRENT_TIMESTAMP
          WHERE user_id = $1 AND product_id = $2
          RETURNING *
        `;
        const result = await client.query(updateQuery, [userId, productId, newQuantity]);
        await client.query('COMMIT');
        return result.rows[0];
      } else {
        // Insert new cart item
        if (quantity > availableStock) throw new Error('Not enough stock available');

        const insertQuery = `
          INSERT INTO cart_items (user_id, product_id, quantity)
          VALUES ($1, $2, $3)
          RETURNING *
        `;
        const result = await client.query(insertQuery, [userId, productId, quantity]);
        await client.query('COMMIT');
        return result.rows[0];
      }
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }


  static async updateCartItem(userId, itemId, quantity) {
    if (quantity <= 0) return this.removeFromCart(userId, itemId);

    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const query = `
        SELECT ci.product_id, p.stock_quantity
        FROM cart_items ci
        JOIN products p ON ci.product_id = p.id
        WHERE ci.id = $1 AND ci.user_id = $2
        FOR UPDATE
      `;
      const result = await client.query(query, [itemId, userId]);

      if (result.rows.length === 0) throw new Error('Cart item not found');

      const availableStock = result.rows[0].stock_quantity;
      if (quantity > availableStock) throw new Error('Not enough stock available');

      const updateQuery = `
        UPDATE cart_items
        SET quantity = $3, updated_at = CURRENT_TIMESTAMP
        WHERE id = $1 AND user_id = $2
        RETURNING *
      `;
      const updateResult = await client.query(updateQuery, [itemId, userId, quantity]);
      await client.query('COMMIT');
      return updateResult.rows[0];
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

 
  static async removeFromCart(userId, itemId) {
    try {
      const query = `
        DELETE FROM cart_items
        WHERE id = $1 AND user_id = $2
        RETURNING *
      `;
      const result = await pool.query(query, [itemId, userId]);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  // Clear all items from a user's cart
  static async clearCart(userId) {
    try {
      const query = `DELETE FROM cart_items WHERE user_id = $1`;
      await pool.query(query, [userId]);
    } catch (error) {
      throw error;
    }
  }

  // Get cart summary
  static async getCartSummary(userId) {
    const query = `
      SELECT
        COUNT(*) as item_count,
        COALESCE(SUM(ci.quantity), 0) as total_quantity,
        COALESCE(SUM(ci.quantity * p.price), 0) as total_amount
      FROM cart_items ci
      JOIN products p ON ci.product_id = p.id
      WHERE ci.user_id = $1
    `;
    const result = await pool.query(query, [userId]);
    return result.rows[0];
  }
}

module.exports = Cart;
