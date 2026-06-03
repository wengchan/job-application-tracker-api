// routes/applications.js
// All the REST endpoints for managing job applications live here.
// An Express Router lets us group these routes and mount them under
// "/applications" in server.js.

const express = require("express");
const router = express.Router();
const { db, STATUSES } = require("../db");

// --- Helper: validate the body of a create/update request ---------------
// Returns an error message string if invalid, or null if everything is OK.
// On create, company and role are required. On update (partial = true) we
// only validate the fields the client actually sent, since any omitted field
// keeps its existing value.
function validateApplication(body, { partial = false } = {}) {
  const { company, role, status } = body;

  if (!partial && (!company || !role)) {
    return "Company and role are required";
  }
  if (status && !STATUSES.includes(status)) {
    return `Status must be one of: ${STATUSES.join(", ")}`;
  }
  return null;
}

// --- GET /applications/stats --------------------------------------------
// NOTE: this must be defined BEFORE "/:id", otherwise Express would treat
// "stats" as an :id value and try to look it up as an application.
router.get("/stats", (req, res) => {
  const total = db.prepare("SELECT COUNT(*) AS count FROM applications").get().count;

  // Count how many applications fall into each status.
  const rows = db
    .prepare("SELECT status, COUNT(*) AS count FROM applications GROUP BY status")
    .all();

  // Build a response like { total, applied, oa, interview, rejected, offer }.
  const stats = { total };
  for (const status of STATUSES) {
    stats[status.toLowerCase()] = 0; // default every status to 0
  }
  for (const row of rows) {
    stats[row.status.toLowerCase()] = row.count;
  }

  res.json(stats);
});

// --- GET /applications ---------------------------------------------------
// Optional ?status=Interview query param to filter by status.
router.get("/", (req, res) => {
  const { status } = req.query;

  let applications;
  if (status) {
    if (!STATUSES.includes(status)) {
      return res
        .status(400)
        .json({ error: `Status must be one of: ${STATUSES.join(", ")}` });
    }
    applications = db
      .prepare("SELECT * FROM applications WHERE status = ? ORDER BY id DESC")
      .all(status);
  } else {
    applications = db
      .prepare("SELECT * FROM applications ORDER BY id DESC")
      .all();
  }

  res.json(applications);
});

// --- GET /applications/:id ----------------------------------------------
router.get("/:id", (req, res) => {
  const app = db
    .prepare("SELECT * FROM applications WHERE id = ?")
    .get(req.params.id);

  if (!app) {
    return res.status(404).json({ error: "Application not found" });
  }
  res.json(app);
});

// --- POST /applications --------------------------------------------------
router.post("/", (req, res) => {
  const error = validateApplication(req.body);
  if (error) {
    return res.status(400).json({ error });
  }

  const { company, role, status, date_applied, job_url, notes } = req.body;

  const result = db
    .prepare(
      `INSERT INTO applications (company, role, status, date_applied, job_url, notes)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .run(
      company,
      role,
      status || "Applied", // default status if none provided
      date_applied || null,
      job_url || null,
      notes || null
    );

  // Return the full row that was just created (201 = Created).
  const created = db
    .prepare("SELECT * FROM applications WHERE id = ?")
    .get(result.lastInsertRowid);

  res.status(201).json(created);
});

// --- PUT /applications/:id -----------------------------------------------
router.put("/:id", (req, res) => {
  const existing = db
    .prepare("SELECT * FROM applications WHERE id = ?")
    .get(req.params.id);

  if (!existing) {
    return res.status(404).json({ error: "Application not found" });
  }

  const error = validateApplication(req.body, { partial: true });
  if (error) {
    return res.status(400).json({ error });
  }

  const { company, role, status, date_applied, job_url, notes } = req.body;

  // Fall back to the existing value for any field the client didn't send.
  db.prepare(
    `UPDATE applications
        SET company = ?, role = ?, status = ?, date_applied = ?,
            job_url = ?, notes = ?, updated_at = datetime('now')
      WHERE id = ?`
  ).run(
    company ?? existing.company,
    role ?? existing.role,
    status ?? existing.status,
    date_applied ?? existing.date_applied,
    job_url ?? existing.job_url,
    notes ?? existing.notes,
    req.params.id
  );

  const updated = db
    .prepare("SELECT * FROM applications WHERE id = ?")
    .get(req.params.id);

  res.json(updated);
});

// --- DELETE /applications/:id --------------------------------------------
router.delete("/:id", (req, res) => {
  const result = db
    .prepare("DELETE FROM applications WHERE id = ?")
    .run(req.params.id);

  if (result.changes === 0) {
    return res.status(404).json({ error: "Application not found" });
  }

  // 204 = No Content: success, but nothing to send back.
  res.status(204).send();
});

module.exports = router;
