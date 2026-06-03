# Job Application Tracker API

A RESTful backend API for tracking job applications. Built to gain hands-on
experience with server-side JavaScript: Node.js, Express, and SQLite.

## Project Overview

This API lets you create, read, update, and delete (CRUD) job application
records, and exposes a statistics endpoint that summarizes applications by
status. Each record tracks the company, role, application status, the date you
applied, a link to the posting, and free-form notes.

## Tech Stack

- **Runtime:** Node.js
- **Web framework:** Express
- **Database:** SQLite (via `better-sqlite3`)
- **API style:** REST, JSON request/response bodies

## Database Schema

Table: `applications`

| Column         | Type    | Notes                                                        |
| -------------- | ------- | ------------------------------------------------------------ |
| `id`           | INTEGER | Primary key, auto-increment                                  |
| `company`      | TEXT    | Required                                                     |
| `role`         | TEXT    | Required                                                     |
| `status`       | TEXT    | One of: `Applied`, `OA`, `Interview`, `Rejected`, `Offer`    |
| `date_applied` | TEXT    | Date you applied (e.g. `2026-05-01`)                         |
| `job_url`      | TEXT    | Link to the job posting                                      |
| `notes`        | TEXT    | Free-form notes                                              |
| `created_at`   | TEXT    | Set automatically when the row is created                    |
| `updated_at`   | TEXT    | Updated automatically on every edit                          |

## API Endpoints

| Method   | Endpoint                  | Description                                  |
| -------- | ------------------------- | -------------------------------------------- |
| `GET`    | `/`                       | Health check                                 |
| `GET`    | `/applications`           | List all applications (optional `?status=`)  |
| `GET`    | `/applications/:id`       | Get a single application by id               |
| `POST`   | `/applications`           | Create a new application                     |
| `PUT`    | `/applications/:id`       | Update an existing application               |
| `DELETE` | `/applications/:id`       | Delete an application                        |
| `GET`    | `/applications/stats`     | Summary counts grouped by status             |

### Example: create an application

```bash
curl -X POST http://localhost:3000/applications \
  -H "Content-Type: application/json" \
  -d '{
    "company": "Google",
    "role": "Software Engineer Intern",
    "status": "Applied",
    "date_applied": "2026-05-01",
    "job_url": "https://careers.google.com/jobs/123",
    "notes": "Referred by a friend."
  }'
```

### Example: stats response

```json
{
  "total": 5,
  "applied": 1,
  "oa": 1,
  "interview": 1,
  "rejected": 1,
  "offer": 1
}
```

## How to Run Locally

```bash
# 1. Install dependencies
npm install

# 2. (Optional) Seed the database with sample data
npm run seed

# 3. Start the server
npm start
# or, with auto-reload on file changes:
npm run dev
```

The server runs at `http://localhost:3000`.

You can test the endpoints with `curl`, [Postman](https://www.postman.com/),
or the VS Code [Thunder Client](https://www.thunderclient.com/) extension.

## Validation & Error Handling

- `company` and `role` are required — missing either returns `400`.
- `status` must be one of the allowed values — otherwise `400`.
- Requesting or updating a non-existent id returns `404`.
- Unexpected server errors return `500` with a JSON error message.

## Future Improvements

- User authentication so multiple people can track their own applications.
- Pagination and sorting on the list endpoint.
- A React (or other) frontend that consumes this API.
- Deployment to Render / Railway / Fly.io.
- Automated tests (e.g. with Jest + Supertest).
