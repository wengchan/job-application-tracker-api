// server.js
// Entry point of the application. Creates the Express server, wires up
// middleware and routes, and starts listening for requests.

const express = require("express");
const applicationsRouter = require("./routes/applications");

const app = express();
const PORT = process.env.PORT || 3000;

// Parse incoming JSON request bodies into req.body.
app.use(express.json());

// Simple request logger so you can see traffic in the terminal.
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

// Health-check / welcome route.
app.get("/", (req, res) => {
  res.json({ message: "Job Tracker API is running" });
});

// Mount all /applications routes.
app.use("/applications", applicationsRouter);

// 404 handler for any route that wasn't matched above.
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// Centralized error handler. If any route throws, Express lands here.
// (4 arguments tells Express this is an error-handling middleware.)
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
