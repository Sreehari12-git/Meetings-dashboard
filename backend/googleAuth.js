// // Imports the googleapis package.
// // This package contains Google API clients, including Google Calendar.
// // google is the main object to access different Google APIs.
// const { google } = require("googleapis");

// const auth = new google.auth.GoogleAuth({
// // Specifies the path to your service account or OAuth client credentials JSON file
// //This file contains the credentials your app uses to authenticate with Google APIs.
//      keyFile: "credentials.json",
// //Defines the permissions your app requests.
// //Here, it’s read-only access to the user’s Google Calendar data.
//   scopes: ["https://www.googleapis.com/auth/calendar.readonly"]
// })

// //Specifies you want to use version 3 of the Calendar API
// //Passes the auth object created above to handle authenticated requests.
// const calendar = google.calendar({
//   version: "v3",
//   auth
// });

// //Exports the calendar client so you can import and use it in other parts of your Node.js app.
// module.exports = calendar;


const { google } = require("googleapis");
const fs = require("fs");

const credentials = JSON.parse(fs.readFileSync("credentials.json"));
const token = JSON.parse(fs.readFileSync("token.json"));

const { client_secret, client_id, redirect_uris } = credentials.installed;

const oAuth2Client = new google.auth.OAuth2(
  client_id,
  client_secret,
  redirect_uris[0]
);

oAuth2Client.setCredentials(token);

const calendar = google.calendar({
  version: "v3",
  auth: oAuth2Client
});

module.exports = calendar;