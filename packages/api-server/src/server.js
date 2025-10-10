require("dotenv").config();
console.log("DATABASE_URL:", process.env.DATABASE_URL); 
const express = require("express");
const session = require("express-session");
const PgSession = require("connect-pg-simple")(session);
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const { pool } = require("./config/database"); // Make sure pool is imported

// Import routes
const authRoutes = require("./routes/auth");
const productRoutes = require("./routes/products");
const usersRouter = require("./routes/users");

const PORT = process.env.PORT || 5000;

const app = express();

// -----------------
// Middleware
// -----------------
app.use(express.json());
app.use(cors());
app.use(helmet());
app.use(morgan("dev"));

// Session middleware (must be BEFORE routes)
app.use(
  session({
    store: new PgSession({
      pool: pool,
      tableName: "session",
    }),
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 1000 * 60 * 60 }, // 1 hour
  })
);

// -----------------
// Routes
// -----------------
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/users", usersRouter);

// -----------------
// Health & status endpoints
// -----------------
app.get("/health", (req, res) => {
  res.json({
    status: "healthy",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || "development",
  });
});

app.get("/ready", (req, res) => {
  res.json({
    status: "ready",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || "development",
  });
});

app.get("/api/status", (req, res) => {
  res.json({
    message: "Waters AI Shop API is running",
    version: "1.0.0",
    phase: 3,
  });
});

// -----------------
// 404 handler
// -----------------
app.use((req, res, next) => {
  res.status(404).json({
    error: "Endpoint not found",
    path: req.originalUrl,
    method: req.method,
  });
});

// -----------------
// Error handler
// -----------------
app.use((err, req, res, next) => {
  console.error("Server error:", err);
  res.status(500).json({
    error: "Internal server error",
    details: err.message,
  });
});

// -----------------
// Start server
// -----------------
(async () => {
  try {
    // Run migrations if needed
    const MigrationRunner = require("./utils/migrations");
    const runner = new MigrationRunner();
    await runner.runMigrations();
    console.log("Database ready");

    app.listen(PORT, () => {
      console.log(`Server is running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("Failed to run migrations:", err);
    process.exit(1);
  }
})();
