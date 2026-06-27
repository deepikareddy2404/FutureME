const { Pool } = require("pg");

// Single shared connection pool for the whole app.
// Reads connection info from DATABASE_URL (see .env.example).
//
// Hosted Postgres providers (Render, Neon, Supabase, etc.) require SSL on
// external connections and reject plain ones with "SSL/TLS required".
// rejectUnauthorized: false is used because these providers use certs not
// in Node's default trust store; the connection is still encrypted, just
// not strictly certificate-validated. Local Postgres (no SSL) is left alone.
const useSSL = process.env.DATABASE_URL && !process.env.DATABASE_URL.includes("localhost") && !process.env.DATABASE_URL.includes("127.0.0.1");

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: useSSL ? { rejectUnauthorized: false } : false,
});

pool.on("error", (err) => {
  console.error("Unexpected error on idle Postgres client", err);
});

module.exports = pool;