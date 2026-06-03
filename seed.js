// seed.js
// Inserts a few sample applications so you have data to play with right away.
// Run it with: npm run seed
// (Safe to run multiple times — it clears existing rows first.)

const { db } = require("./db");

const samples = [
  {
    company: "Google",
    role: "Software Engineer Intern",
    status: "OA",
    date_applied: "2026-05-01",
    job_url: "https://careers.google.com/jobs/123",
    notes: "Completed online assessment, waiting for results.",
  },
  {
    company: "Shopify",
    role: "Backend Developer Intern",
    status: "Interview",
    date_applied: "2026-04-20",
    job_url: "https://shopify.com/careers/456",
    notes: "Technical interview scheduled for next week.",
  },
  {
    company: "Stripe",
    role: "Full Stack Engineer",
    status: "Applied",
    date_applied: "2026-05-15",
    job_url: null,
    notes: null,
  },
  {
    company: "Amazon",
    role: "SDE Intern",
    status: "Rejected",
    date_applied: "2026-03-10",
    job_url: null,
    notes: "Rejected after OA.",
  },
  {
    company: "Local Startup",
    role: "Junior Developer",
    status: "Offer",
    date_applied: "2026-02-28",
    job_url: null,
    notes: "Received offer! Deciding by June 10.",
  },
];

db.prepare("DELETE FROM applications").run();

const insert = db.prepare(
  `INSERT INTO applications (company, role, status, date_applied, job_url, notes)
   VALUES (?, ?, ?, ?, ?, ?)`
);

for (const s of samples) {
  insert.run(s.company, s.role, s.status, s.date_applied, s.job_url, s.notes);
}

console.log(`Seeded ${samples.length} sample applications.`);
