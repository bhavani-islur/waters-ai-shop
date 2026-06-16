const express = require("express");
const {pool} = require("../config/database");
const authenticateToken = require("../middleware/authmiddleware");
const authorizeRoles = require("../middleware/rolemiddleware");

const router = express.Router();


router.post("/", authenticateToken, authorizeRoles("admin"), async (req, res) => {
  try {
    const { name, description, price, category, stock_quantity } = req.body; 
    // Note: image_url is not in the database schema yet, so we rely on frontend fallback
    const result = await pool.query(
      "INSERT INTO products (name, description, price, category, stock_quantity) VALUES ($1, $2, $3, $4, $5) RETURNING *",
      [name, description, price, category, stock_quantity]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});





// router.get("/:id", async (req, res) => {
//   try {
//     const result = await pool.query("SELECT * FROM products WHERE id=$1", [req.params.id]);
//     if (result.rows.length === 0) return res.status(404).json({ error: "Product not found" });
//     res.json(result.rows[0]);
//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// });


router.put("/:id", authenticateToken, authorizeRoles("admin"), async (req, res) => {
  try {
    const { name, description, price } = req.body;
    const result = await pool.query(
      "UPDATE products SET name=$1, description=$2, price=$3 WHERE id=$4 RETURNING *",
      [name, description, price, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: "Product not found" });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


router.delete("/:id", authenticateToken, authorizeRoles("admin"), async (req, res) => {
  try {
    const result = await pool.query("DELETE FROM products WHERE id=$1 RETURNING *", [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: "Product not found" });
    res.json({ message: "Product deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
router.get("/", async (req, res) => {
  try {
    const { category, search } = req.query;

    let query = "SELECT * FROM products WHERE 1=1";
    const values = [];

    if (category) {
      values.push(category);
      query += ` AND category = $${values.length}`;
    }

    if (search) {
      values.push(`%${search}%`);
      query += ` AND name ILIKE $${values.length}`;
    }

    const result = await pool.query(query, values);
    res.json(result.rows);
  } catch (err) {
    console.error("Error fetching products:", err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
