const pool = require("./db");

(async () => {
  const result = await pool.query("SELECT * FROM meetings");
  console.log(result.rows);
  process.exit();
})();