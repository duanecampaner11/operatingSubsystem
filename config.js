'use strict';
// Loads settings from the ".env" file (if present) so nothing needs to be typed in PowerShell.
// No extra npm package needed. Real environment variables always win over .env values.
const fs = require('fs'), path = require('path');

const envFile = path.join(__dirname, '.env');
if (fs.existsSync(envFile)) {
  for (const raw of fs.readFileSync(envFile, 'utf8').split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const i = line.indexOf('='); if (i < 1) continue;
    const key = line.slice(0, i).trim();
    let val = line.slice(i + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) val = val.slice(1, -1);
    if (process.env[key] === undefined) process.env[key] = val;
  }
}

const e = process.env;
// Atlas: build the URI from OR_MONGO_HOST / USER / PASSWORD (password is URL-encoded here).
const atlasUri = e.OR_MONGO_HOST && e.OR_MONGO_USER && e.OR_MONGO_PASSWORD
  ? `mongodb+srv://${encodeURIComponent(e.OR_MONGO_USER)}:${encodeURIComponent(e.OR_MONGO_PASSWORD)}@${e.OR_MONGO_HOST}/?retryWrites=true&w=majority`
  : '';
module.exports = {
  PORT: +e.PORT || 5050,
  HOST: e.HOST || '0.0.0.0',                       // 0.0.0.0 = reachable from other devices on the LAN
  MONGO_URI: e.OR_MONGO_URI || atlasUri || 'mongodb://127.0.0.1:27017',
  MONGO_DB: e.OR_MONGO_DB || 'or_scheduling',      // put the SHARED database name here
  // Optional: read patients from a shared registry instead of this app's own patients collection (read-only)
  PATIENTS_DB: e.OR_PATIENTS_DB || '',                       // e.g. medilink_lab_dev
  PATIENTS_COLLECTION: e.OR_PATIENTS_COLLECTION || 'patients',
  PREFIX: e.OR_COLLECTION_PREFIX || '',            // e.g. "or_" -> or_users, or_patients ...
  ADMIN_USERNAME: e.ADMIN_USERNAME || 'admin',
  ADMIN_PASSWORD: e.ADMIN_PASSWORD || 'Admin@123',
  SESSION_HOURS: +e.SESSION_HOURS || 8,
  TIMEZONE: e.OR_TIMEZONE || 'Asia/Manila'          // the hospital's time zone; "now" for scheduling is taken from this, not from the server's clock
};
