const express = require("express");
const cors = require("cors");
const pool = require("./db");
const fetchMeetings = require("./fetchMeetings");
require("./cronJob");

const app = express();
app.use(cors());
app.use(express.json());

// ─────────────────────────────────────────────
// GET /meetings
// Returns all stored meetings, newest first.
// Optional query params: ?start=ISO&end=ISO to filter by range.
// ─────────────────────────────────────────────
app.get("/meetings", async (req, res) => {
  try {
    const { start, end } = req.query;

    let query = "SELECT * FROM meetings";
    const params = [];

    if (start && end) {
      query += " WHERE start_time >= $1 AND end_time <= $2";
      params.push(new Date(start), new Date(end));
    }

    query += " ORDER BY start_time DESC";

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    console.error("Error querying meetings:", err);
    res.status(500).json({ error: "Failed to fetch meetings" });
  }
});

// ─────────────────────────────────────────────
// POST /fetch-meetings
// Manually trigger a calendar sync for any date range.
//
// Body (JSON):
//   { "start": "2025-03-10T00:00:00Z", "end": "2025-03-10T23:59:59Z" }
//   or omit both to fetch the last 24 hours automatically.
//
// Logs the run into the configurations table.
// ─────────────────────────────────────────────
app.post("/fetch-meetings", async (req, res) => {
  try {
    let { start, end } = req.body;

    // Default to last 24 hours if no range supplied
    if (!start || !end) {
      end = new Date();
      start = new Date(end.getTime() - 24 * 60 * 60 * 1000);
    } else {
      start = new Date(start);
      end = new Date(end);
    }

    if (isNaN(start) || isNaN(end)) {
      return res.status(400).json({ error: "Invalid start or end datetime" });
    }

    if (start >= end) {
      return res.status(400).json({ error: "start must be before end" });
    }

    const count = await fetchMeetings(start, end);

    // Record this manual run in configurations
    await pool.query(
      `INSERT INTO configurations (start_datetime, end_datetime, fetch_type)
       VALUES ($1, $2, $3)`,
      [start, end, "manual"]
    );

    res.json({
      message: `Fetched and stored ${count} new meeting(s)`,
      range: { start, end },
      inserted: count
    });
  } catch (err) {
    console.error("Error in manual fetch:", err);
    res.status(500).json({ error: "Failed to fetch meetings from Google Calendar" });
  }
});

// ─────────────────────────────────────────────
// GET /fetch-history
// Returns the log of all past fetches (cron + manual) from configurations.
// ─────────────────────────────────────────────
app.get("/fetch-history", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM configurations ORDER BY id DESC"
    );
    res.json(result.rows);
  } catch (err) {
    console.error("Error querying fetch history:", err);
    res.status(500).json({ error: "Failed to fetch history" });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});