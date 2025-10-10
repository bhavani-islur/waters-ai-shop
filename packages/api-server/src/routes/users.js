const express = require("express");
const User = require("../models/user"); 
const { pool } = require("../config/database");

const router = express.Router();

// Create user (POST /api/users)
router.post("/", async (req, res) => {
  try {
    const { username, email, password } = req.body;
    if (!username || !email || !password) {
      return res.status(400).json({ error: "All fields are required" });
    }

    const user = await User.create({ username, email, password });
    res.status(201).json(user);
  } catch (err) {
    console.error("Error creating user:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get all users (GET /api/users)
router.get("/", async (req, res) => {
  try {
    const result = await pool.query("SELECT id, username, email, role FROM users");
    res.json(result.rows);
  } catch (err) {
    console.error("Error fetching users:", err);
    res.status(500).json({error: err.message});
  }
});


// Example: Get user by email (GET /api/users/:email)
router.get("/:email", async (req, res) => {
  try {
    const user = await User.findByEmail(req.params.email);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    res.json(user);
  } catch (err) {
  console.error("Error creating user:", err);  // full error in console
  res.status(500).json({ error: err.message }); // send exact error
}
});

module.exports = router;
