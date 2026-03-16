const express = require("express");
const cors = require("cors");
const pool = require("./db");
require("./cronJob");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/meetings", async (req, res) => {
  // FIX: Without try/catch, any DB error throws an unhandled promise rejection
  // and leaves the client hanging with no response
  try {
    const result = await pool.query(
      "SELECT * FROM meetings ORDER BY start_time DESC"
    );
    res.json(result.rows);
  } catch (err) {
    console.error("Error querying meetings:", err);
    res.status(500).json({ error: "Failed to fetch meetings" });
  }
});

app.listen(5000, () => {
  console.log("Server running on port 5000");
});