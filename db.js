// db.js
// Sets up the SQLite database connection and creates the `applications` table
// if it doesn't already exist. This file is imported by the route handlers
// so they all share a single database connection.
//
// We use Node's BUILT-IN sqlite module (node:sqlite), so there are no native
// dependencies to compile — it ships with modern versions of Node.

const { DatabaseSync } = require("node:sqlite");
const path = require("path");

// The database is stored in a single file on disk (job-tracker.db).
// DatabaseSync is synchronous, which keeps the code simple for a small app.
const db = new DatabaseSync(path.join(__dirname, "job-tracker.db"));

// Improves write reliability and concurrency. Safe default for most apps.
db.exec("PRAGMA journal_mode = WAL;");

// Allowed values for the `status` column. We enforce this with a CHECK
// constraint so the database itself rejects invalid statuses.
const STATUSES = ["Applied", "OA", "Interview", "Rejected", "Offer"];

// Create the table the first time the app runs.
db.exec(`
  CREATE TABLE IF NOT EXISTS applications (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    company      TEXT    NOT NULL,
    role         TEXT    NOT NULL,
    status       TEXT    NOT NULL DEFAULT 'Applied'
                 CHECK (status IN ('Applied', 'OA', 'Interview', 'Rejected', 'Offer')),
    date_applied TEXT,
    job_url      TEXT,
    notes        TEXT,
    created_at   TEXT    NOT NULL DEFAULT (datetime('now')),
    updated_at   TEXT    NOT NULL DEFAULT (datetime('now'))
  );
`);

module.exports = { db, STATUSES };
