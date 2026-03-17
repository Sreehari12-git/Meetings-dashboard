const calendar = require("./googleAuth");
const pool = require("./db");

/**
 * Fetches Google Calendar events between `start` and `end`,
 * inserts them into the meetings table, and returns the count inserted.
 *
 * @param {Date|string} start
 * @param {Date|string} end
 * @returns {Promise<number>} number of events inserted
 */
async function fetchMeetings(start, end) {
  const res = await calendar.events.list({
    calendarId: "primary",
    timeMin: new Date(start).toISOString(),
    timeMax: new Date(end).toISOString(),
    singleEvents: true,
    orderBy: "startTime"
  });

  // Default to [] — prevents TypeError when no events are returned
  const events = res.data.items || [];
  let insertedCount = 0;

  for (let event of events) {
    // All-day events use event.start.date instead of event.start.dateTime
    const startTime = new Date(event.start.dateTime || event.start.date);
    const endTime = new Date(event.end.dateTime || event.end.date);

    // Duration in minutes
    const duration = (endTime - startTime) / (1000 * 60);

    const result = await pool.query(
      `INSERT INTO meetings
        (google_event_id, title, description, start_time, end_time, duration_minutes)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (google_event_id) DO NOTHING`,
      [
        event.id,
        event.summary || "(No Title)",
        event.description || null,
        startTime,
        endTime,
        duration
      ]
    );

    if (result.rowCount > 0) insertedCount++;
  }

  return insertedCount;
}

module.exports = fetchMeetings;