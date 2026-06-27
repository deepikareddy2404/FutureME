const { Pool } = require("pg");

// Single shared connection pool for the whole app.
// Reads connection info from DATABASE_URL (see .env.example).
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

pool.on("error", (err) => {
  console.error("Unexpected error on idle Postgres client", err);
});

module.exports = pool;
