require("dotenv").config();
console.log("DATABASE_URL:", process.env.DATABASE_URL);

const express = require("express");
const session = require("express-session");
const PgSession = require("connect-pg-simple")(session);
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const { pool, checkDatabaseHealth } = require("./config/database");
const MigrationRunner = require("./utils/migrations");

const app = express();
const PORT = process.env.PORT || 5000;

// -----------------
// Middleware Setup
// -----------------
app.use(express.json());
app.use(
  cors({
    origin:
      process.env.NODE_ENV === "production"
        ? ["https://waters-ai-shop.vercel.app"]
        : ["http://localhost:3000", "http://localhost:3001"],
    credentials: true,
  })
);
app.use(helmet());
app.use(morgan("dev"));

// -----------------
// Session Configuration
// -----------------
app.use(
  session({
    store: new PgSession({
      pool: pool,
      tableName: "session",
    }),
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: process.env.NODE_ENV === "production",
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
    },
  })
);

// -----------------
// Import Routes
// -----------------
const authRoutes = require("./routes/auth");
const productRoutes = require("./routes/products");
const usersRoutes = require("./routes/users");
const cartRoutes = require("./routes/cart");
const orderRoutes = require("./routes/orders");
const paymentRoutes = require("./routes/payments");

// -----------------
// Route Mounting
// -----------------
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/payments", paymentRoutes);

// -----------------
// Health & Status Endpoints
// -----------------
app.get("/health", async (req, res) => {
  const dbHealth = await checkDatabaseHealth();
  res.json({
    status: dbHealth.status === "healthy" ? "healthy" : "unhealthy",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || "development",
    database: dbHealth,
    session: req.session ? "enabled" : "disabled",
  });
});

app.get("/ready", async (req, res) => {
  const dbHealth = await checkDatabaseHealth();
  if (dbHealth.status === "healthy") {
    res.json({ status: "ready", database: "connected" });
  } else {
    res.status(503).json({ status: "not ready", database: "disconnected" });
  }
});

app.get("/api/status", (req, res) => {
  res.json({
    message: "Waters AI Shop API is running",
    version: "1.0.0",
    phase: 5,
    features: [
      "User Authentication & Session Handling",
      "Product Management",
      "Cart System (Add, Update, Remove Items)",
      "Order Checkout & Management",
      "Role-Based Access Control",
    ],
  });
});

// -----------------
// Error Handling
// -----------------
app.use((err, req, res, next) => {
  console.error("Server error:", err);
  res.status(err.status || 500).json({
    error:
      process.env.NODE_ENV === "production"
        ? "Internal server error"
        : err.message,
  });
});

app.use((req, res) => {
  res.status(404).json({
    error: "Endpoint not found",
    path: req.originalUrl,
    method: req.method,
  });
});

// -----------------
// Initialize DB & Start Server
// -----------------
(async () => {
  try {
    const runner = new MigrationRunner();
    await runner.runMigrations();
    console.log(" Database migrations completed");

    const server = app.listen(PORT, () => {
      console.log(` Server running on http://localhost:${PORT}`);
      console.log(` Connected to PostgreSQL`);
      console.log(` Cart &  Orders modules active`);
    });

    // Initialize WebSocket Server
    const setupWebSocket = require('./websocket');
    setupWebSocket(server);

  } catch (err) {
    console.error(" Failed to start server:", err);
    process.exit(1);
  }
})();

module.exports = app;
