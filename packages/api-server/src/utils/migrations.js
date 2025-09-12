const { pool } = require("../config/database");
const fs = require("fs").promises;
const path = require("path");

class MigrationRunner {
  // Create migrations tracking table
  async createMigrationsTable() {
    const query = `
      CREATE TABLE IF NOT EXISTS migrations (
        id SERIAL PRIMARY KEY,
        filename VARCHAR(255) UNIQUE NOT NULL,
        executed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `;
    await pool.query(query);
  }

  // Run all migrations
  async runMigrations() {
    console.log("Running database migrations...");
    await this.createMigrationsTable();

    const migrationsDir = path.join(__dirname, "../migrations");

    try {
      const files = await fs.readdir(migrationsDir);
      const sqlFiles = files.filter((f) => f.endsWith(".sql")).sort();

      for (const file of sqlFiles) {
        await this.executeMigration(file);
      }

      console.log("All migrations completed");
    } catch (error) {
      console.error("Migrations failed:", error);
      throw error;
    }
  }

  // Execute single migration
  async executeMigration(filename) {
    const checkQuery = "SELECT 1 FROM migrations WHERE filename = $1";
    const existing = await pool.query(checkQuery, [filename]);

    if (existing.rows.length > 0) {
      console.log(`Skipping ${filename} (already executed)`);
      return;
    }

    const migrationPath = path.join(__dirname, "../migrations", filename);
    const sql = await fs.readFile(migrationPath, "utf8");

    const statements = sql
      .replace(/\r\n/g, "\n")
      .split(";")
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      for (const statement of statements) {
        console.log("Executing:", statement); 
        await client.query(statement);
      }
      await client.query(
        "INSERT INTO migrations (filename) VALUES ($1)",
        [filename]
      );
      await client.query("COMMIT");
      console.log(`Executed migration: ${filename}`);
    } catch (error) {
      await client.query("ROLLBACK");
      console.error("Migration failed in:", filename, error);
      throw error;
    } finally {
      client.release();
    }
  }
}

module.exports = MigrationRunner;
