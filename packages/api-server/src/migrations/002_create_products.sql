CREATE TABLE IF NOT EXISTS products (
  id SERIAL PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  description TEXT,
  price NUMERIC(10,2) NOT NULL,
  category VARCHAR(50),
  stock_quantity INTEGER NOT NULL DEFAULT 0 CHECK(stock_quantity>=0),
  created_at TIMESTAMP DEFAULT NOW()
);
