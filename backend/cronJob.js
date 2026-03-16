const cron = require("node-cron");
const fetchMeetings = require("./fetchMeetings");

// TESTING: runs every minute — change back to "0 10 * * *" for production
cron.schedule("* * * * *", async () => {
  const start = new Date();
  start.setDate(start.getDate() - 1);
  start.setHours(0, 0, 0, 0);

  const end = new Date();
  end.setDate(end.getDate() - 1);
  end.setHours(23, 59, 59);

  try {
    await fetchMeetings(start, end);
    console.log("Meetings fetched successfully for", start.toDateString());
  } catch (err) {
    console.error("Error fetching meetings in cron job:", err);
  }
});