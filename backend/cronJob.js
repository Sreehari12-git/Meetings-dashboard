const cron = require("node-cron");
const fetchMeetings = require("./fetchMeetings");
const pool = require("./db");

// Runs every day at 10:00 AM — fetches the previous 24 hours of meetings
cron.schedule("0 10 * * *", async () => {
  const end = new Date();
  const start = new Date(end.getTime() - 24 * 60 * 60 * 1000); // exactly 24 hrs ago

  try {
    const count = await fetchMeetings(start, end);

    // Log this run into the configurations table
    await pool.query(
      `INSERT INTO configurations (start_datetime, end_datetime, fetch_type)
       VALUES ($1, $2, $3)`,
      [start, end, "cron"]
    );

    console.log(`[CRON] Fetched ${count} meeting(s) from ${start.toISOString()} to ${end.toISOString()}`);
  } catch (err) {
    console.error("[CRON] Error fetching meetings:", err);
  }
});

console.log("[CRON] Scheduled: daily at 10:00 AM");