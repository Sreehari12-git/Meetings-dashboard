// // Imports the Google Calendar API client from your googleAuth module (which you set up with credentials).
// // Imports the PostgreSQL connection pool from your db module to run queries.
// const calendar = require("./googleAuth");
// const pool = require("./db");

// //Declares an asynchronous function named fetchMeetings that takes two parameters:
// // start: start date/time (likely a string or Date) to fetch events froms
// // end: end date/time to fetch events until
// async function fetchMeetings(start, end) {
// //Calls Google Calendar’s events.list API to get calendar events within the time range.
//   const res = await calendar.events.list({
//  //Parameters explained:
// // calendarId: "primary" — your main Google calendar
// // timeMin and timeMax — limits the event query to the date/time range you specify (converted to ISO string)
// // singleEvents: true — expands recurring events into single instances
// // orderBy: "startTime" — sorts events by their start time ascending
// // await waits for the API response and stores it in res.
//     calendarId: "primary",
//     timeMin: new Date(start).toISOString(),
//     timeMax: new Date(end).toISOString(),
//     singleEvents: true,
//     orderBy: "startTime"
//   });

//   //Extracts the list of event objects from the API response.
//   const events = res.data.items;

// //Loops through each event fetched from Google Calenda
//   for (let event of events) {

// //Converts the event’s start and end times (which come as ISO strings) into JavaScript Date objects.
//     const startTime = new Date(event.start.dateTime);
//     const endTime = new Date(event.end.dateTime);

//     //Calculates the duration of the event in minutes by subtracting start from end (milliseconds), then dividing by 1000 to get seconds and by 60 to get minutes.
//     const duration =
//       (endTime - startTime) / (1000 * 60);

// //Runs an SQL INSERT query to add the event data into your meetings table in PostgreSQL.
// //Uses parameterized query placeholders $1, $2, etc., for security against SQL injection.
//     await pool.query(
//       `INSERT INTO meetings
//       (google_event_id,title,description,start_time,end_time,duration_minutes)
//       VALUES ($1,$2,$3,$4,$5,$6)
//       ON CONFLICT (google_event_id) DO NOTHING`,
//       [
//         event.id,
//         event.summary,
//         event.description,
//         startTime,
//         endTime,
//         duration
//       ]
//     );

//   }

// }

// module.exports = fetchMeetings;

const calendar = require("./googleAuth");
const pool = require("./db");

async function fetchMeetings(start, end) {
  const res = await calendar.events.list({
    calendarId: "primary",
    timeMin: new Date(start).toISOString(),
    timeMax: new Date(end).toISOString(),
    singleEvents: true,
    orderBy: "startTime"
  });

  // FIX 1: Default to [] — prevents TypeError when no events are returned (items is undefined)
  const events = res.data.items || [];

  for (let event of events) {
    // FIX 2: All-day events use event.start.date, not event.start.dateTime
    // Fall back to .date so all-day events don't produce an Invalid Date
    const startTime = new Date(event.start.dateTime || event.start.date);
    const endTime = new Date(event.end.dateTime || event.end.date);

    const duration = (endTime - startTime) / (1000 * 60);

    await pool.query(
      `INSERT INTO meetings
      (google_event_id,title,description,start_time,end_time,duration_minutes)
      VALUES ($1,$2,$3,$4,$5,$6)
      ON CONFLICT (google_event_id) DO NOTHING`,
      [
        event.id,
        event.summary,
        event.description,
        startTime,
        endTime,
        duration
      ]
    );
  }
}

module.exports = fetchMeetings;