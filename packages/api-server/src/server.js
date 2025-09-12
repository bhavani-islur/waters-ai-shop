// const usersRouter = require("./routes/user");
require("dotenv").config();
const express = require('express');
const app = express();
const PORT = process.env.PORT || 5000;
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const { checkDatabaseHealth } = require("./config/database");
const MigrationRunner = require("./utils/migrations");

// Import routes
const authRoutes = require("./routes/auth");
const productRoutes = require("./routes/products");
const  usersRouter=require("./routes/users")
const authRoutes = require("./routes/auth");
const productRoutes = require("./routes/products");

app.use("/auth", authRoutes);       
app.use("/products", productRoutes); 

app.use(cors());
app.use(helmet());
app.use(morgan('dev'));
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({
    status:'healthy',
    timestamp:new Date().toISOString(),
    uptime:process.uptime(),
    enviroment:process.env.NODE_ENV || 'development'
  });
});

app.get('/ready', (req, res) => {
  res.json({
    status:'ready',
    timestamp:new Date().toISOString(),
    uptime:process.uptime(),
    enviroment:process.env.NODE_ENV || 'development'
  });
});

app.get('/api/status',(req,res)=>{
  res.json({
    message:'Waters ai shop API is running',
    version:'1.0.0',
    phase:3
  });
});

// Mount routes
app.use("/auth", authRoutes);       // -> /auth/register , /auth/login
app.use("/products", productRoutes); // -> /products , /products/:id

// 404 handler

app.use("/api/users", usersRouter);

app.use((req,res,next) =>{
  res.status(404).json({
    error:'Endpoint not found',
    path:req.originalUrl,
    method:req.method
  });
});

// Error handler
app.use((err,req,res,next) =>{
  console.error('server error:',err);
  res.status(500).json({
    error:'Internal server Error',
    details:err.message
  });
});

(async () => {
  try {
    const runner = new MigrationRunner();
    await runner.runMigrations();   
    console.log("Database ready");

    app.listen(PORT, () => {
      console.log(`🚀 Server is running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("Failed to run migrations:", err);
    process.exit(1);
  }
})();
