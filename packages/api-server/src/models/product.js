const { pool } = require("../config/database");

class Product {
  // Add a new product
  static async create({ name, description, price }) {
    const result = await pool.query(
      `INSERT INTO products (name, description, price)
       VALUES ($1, $2, $3)
       RETURNING id, name, description, price, created_at`,
      [name, description, price]
    );
    return result.rows[0];
  }

  // Get all products
  static async findAll() {
    const result = await pool.query(`SELECT * FROM products ORDER BY created_at DESC`);
    return result.rows;
  }
}

module.exports = Product;
