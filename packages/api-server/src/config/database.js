const {Pool } = require("pg");

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }, // required for Neon
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

pool.on("connect", () => {
  console.log("Connected to PostgreSQL (Neon)");
});

pool.on("error", (err) => {
  console.error("Database connection error:", err);
});

// Health check function
const checkDatabaseHealth = async () => {
  try {
    const client = await pool.connect();
    const result = await client.query("SELECT NOW()");
    client.release();
    return {
      status: "healthy",
      timestamp: result.rows[0].now,
      connections: pool.totalCount,
    };
  } catch (error) {
    return { status: "unhealthy", error: error.message };
  }
};

module.exports = { pool, checkDatabaseHealth };
