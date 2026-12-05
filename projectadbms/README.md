# University Course Registration System
**Group 1 — Advanced Database Management Systems (ADBMS)**

## Entities & Collections

| Collection | Fields |
|---|---|
| `students` | student_id, name, email, department, semester |
| `instructors` | instructor_id, name, department, email |
| `courses` | course_id, course_title, credit_hours, department, instructor_id |
| `registrations` | registration_id, student_id, course_id, registration_date, status |

**Compound unique index:** `{ student_id: 1, course_id: 1 }` on registrations — prevents duplicate enrolments.

## Quick Start

### 1. Start MongoDB
```
net start MongoDB
```
Or via the Windows Services panel.

### 2. Start Backend
```
cd backend
npm install
npm run dev
```
Server: http://localhost:5000

The backend connects to MongoDB, applies `$jsonSchema` validators, and seeds sample university data automatically on first run.

### 3. Start Frontend
```
cd frontend
npm install
npm start
```
App: http://localhost:3000

## Aggregation Pipelines

| # | Endpoint | Description |
|---|---|---|
| 1 | `GET /api/aggregations/students-per-course` | Total active students per course (`$group + $lookup + $sort`) |
| 2 | `GET /api/aggregations/student-courses/:id` | All courses for a student (`$match + $lookup + $unwind + $group`) |
| 3 | `GET /api/aggregations/department-stats` | Enrolment breakdown by department |

## API Health Check
```
GET http://localhost:5000/api/health
```
Returns DB connection status and collection counts.

## Stack
- **MongoDB 8.x** — database with `$jsonSchema` validation
- **Mongoose 7** — ODM, compound indexes
- **Express 4** — REST API
- **React 18** — frontend SPA
