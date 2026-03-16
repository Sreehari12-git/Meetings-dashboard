const { Pool } = require("pg");

const pool = new Pool({
  user: "postgres",
  host: "localhost",
  database: "meeting_dashboard",
  password: "password",
  port: 5432
});

module.exports = pool;