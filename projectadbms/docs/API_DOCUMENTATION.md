# API Documentation
## University Course Registration System

Base URL: `http://localhost:5000/api`

---

## Table of Contents

1. [Authentication](#authentication)
2. [Students API](#students-api)
3. [Instructors API](#instructors-api)
4. [Courses API](#courses-api)
5. [Registrations API](#registrations-api)
6. [Aggregations API](#aggregations-api)
7. [Error Responses](#error-responses)

---

## Authentication

Currently, the API does not require authentication. For production use, implement JWT or OAuth 2.0.

---

## Students API

### Get All Students

**Endpoint**: `GET /students`

**Description**: Retrieve all students

**Response**:
```json
{
  "success": true,
  "count": 12,
  "data": [
    {
      "_id": "...",
      "student_id": "STU00001",
      "name": "Alice Johnson",
      "email": "alice.johnson@student.edu",
      "department": "Computer Science",
      "semester": 3,
      "createdAt": "2024-11-16T...",
      "updatedAt": "2024-11-16T..."
    }
  ]
}
```

### Get Student by ID

**Endpoint**: `GET /students/:id`

**Parameters**:
- `id` (path): Student ID (e.g., STU00001)

**Response**:
```json
{
  "success": true,
  "data": {
    "student_id": "STU00001",
    "name": "Alice Johnson",
    "email": "alice.johnson@student.edu",
    "department": "Computer Science",
    "semester": 3
  }
}
```

### Create Student

**Endpoint**: `POST /students`

**Request Body**:
```json
{
  "student_id": "STU00013",
  "name": "John Doe",
  "email": "john.doe@student.edu",
  "department": "Computer Science",
  "semester": 1
}
```

**Response**:
```json
{
  "success": true,
  "data": { ... },
  "message": "Student created successfully"
}
```

### Update Student

**Endpoint**: `PUT /students/:id`

**Parameters**:
- `id` (path): Student ID

**Request Body**:
```json
{
  "name": "John Updated Doe",
  "semester": 2
}
```

**Response**:
```json
{
  "success": true,
  "data": { ... },
  "message": "Student updated successfully"
}
```

### Delete Student

**Endpoint**: `DELETE /students/:id`

**Parameters**:
- `id` (path): Student ID

**Response**:
```json
{
  "success": true,
  "data": {},
  "message": "Student deleted successfully"
}
```

### Get Students by Department

**Endpoint**: `GET /students/department/:dept`

**Parameters**:
- `dept` (path): Department name (e.g., "Computer Science")

**Response**:
```json
{
  "success": true,
  "count": 5,
  "data": [ ... ]
}
```

---

## Instructors API

### Get All Instructors

**Endpoint**: `GET /instructors`

**Response**:
```json
{
  "success": true,
  "count": 7,
  "data": [
    {
      "instructor_id": "INS00001",
      "name": "Dr. John Smith",
      "department": "Computer Science",
      "email": "john.smith@university.edu"
    }
  ]
}
```

### Get Instructor by ID

**Endpoint**: `GET /instructors/:id`

**Parameters**:
- `id` (path): Instructor ID (e.g., INS00001)

### Create Instructor

**Endpoint**: `POST /instructors`

**Request Body**:
```json
{
  "instructor_id": "INS00008",
  "name": "Dr. Jane Smith",
  "department": "Biology",
  "email": "jane.smith@university.edu"
}
```

### Update Instructor

**Endpoint**: `PUT /instructors/:id`

### Delete Instructor

**Endpoint**: `DELETE /instructors/:id`

### Get Instructors by Department

**Endpoint**: `GET /instructors/department/:dept`

---

## Courses API

### Get All Courses

**Endpoint**: `GET /courses`

**Response**:
```json
{
  "success": true,
  "count": 10,
  "data": [
    {
      "course_id": "CS101",
      "course_title": "Introduction to Programming",
      "credit_hours": 3,
      "department": "Computer Science",
      "instructor_id": "INS00001"
    }
  ]
}
```

### Get Course by ID

**Endpoint**: `GET /courses/:id`

**Parameters**:
- `id` (path): Course ID (e.g., CS101)

### Create Course

**Endpoint**: `POST /courses`

**Request Body**:
```json
{
  "course_id": "CS501",
  "course_title": "Artificial Intelligence",
  "credit_hours": 3,
  "department": "Computer Science",
  "instructor_id": "INS00002"
}
```

### Update Course

**Endpoint**: `PUT /courses/:id`

### Delete Course

**Endpoint**: `DELETE /courses/:id`

### Get Courses by Department

**Endpoint**: `GET /courses/department/:dept`

### Get Courses by Instructor

**Endpoint**: `GET /courses/instructor/:id`

**Parameters**:
- `id` (path): Instructor ID

---

## Registrations API

### Get All Registrations

**Endpoint**: `GET /registrations`

**Response**:
```json
{
  "success": true,
  "count": 27,
  "data": [
    {
      "registration_id": "REG00001",
      "student_id": "STU00001",
      "course_id": "CS201",
      "registration_date": "2024-08-15T00:00:00.000Z",
      "status": "Active"
    }
  ]
}
```

### Get Registration by ID

**Endpoint**: `GET /registrations/:id`

### Create Registration

**Endpoint**: `POST /registrations`

**Request Body**:
```json
{
  "registration_id": "REG00028",
  "student_id": "STU00001",
  "course_id": "CS401",
  "registration_date": "2024-11-16",
  "status": "Active"
}
```

**Note**: This will fail if the student is already registered for this course (compound unique index).

### Update Registration

**Endpoint**: `PUT /registrations/:id`

**Common use case**: Update status

```json
{
  "status": "Completed"
}
```

### Delete Registration

**Endpoint**: `DELETE /registrations/:id`

### Get Registrations by Student

**Endpoint**: `GET /registrations/student/:id`

**Parameters**:
- `id` (path): Student ID

### Get Registrations by Course

**Endpoint**: `GET /registrations/course/:id`

**Parameters**:
- `id` (path): Course ID

### Get Registrations by Status

**Endpoint**: `GET /registrations/status/:status`

**Parameters**:
- `status` (path): Registration status (Active, Dropped, Completed, Pending)

---

## Aggregations API

### Get Students Per Course (Required Aggregation 1)

**Endpoint**: `GET /aggregations/students-per-course`

**Description**: Returns total number of active students enrolled in each course with complete course and instructor details.

**Response**:
```json
{
  "success": true,
  "count": 10,
  "data": [
    {
      "course_id": "CS301",
      "course_title": "Database Management Systems",
      "credit_hours": 3,
      "department": "Computer Science",
      "instructor_name": "Prof. Sarah Johnson",
      "totalStudents": 5,
      "students": ["STU00001", "STU00002", "STU00004", "STU00008", "STU00011"]
    }
  ],
  "message": "Total students enrolled per course retrieved successfully"
}
```

**Aggregation Pipeline**:
- Filters by status: "Active"
- Groups by course_id
- Counts students per course
- Performs $lookup on courses and instructors collections
- Sorts by totalStudents (descending)

### Get Courses by Student (Required Aggregation 2)

**Endpoint**: `GET /aggregations/student-courses/:student_id`

**Parameters**:
- `student_id` (path): Student ID (e.g., STU00001)

**Description**: Lists all courses registered by a specific student using $lookup to join multiple collections.

**Response**:
```json
{
  "success": true,
  "data": {
    "student_id": "STU00001",
    "name": "Alice Johnson",
    "email": "alice.johnson@student.edu",
    "department": "Computer Science",
    "semester": 3,
    "totalCourses": 3,
    "totalCreditHours": 11,
    "courses": [
      {
        "registration_id": "REG00001",
        "course_id": "CS201",
        "course_title": "Data Structures and Algorithms",
        "credit_hours": 4,
        "department": "Computer Science",
        "instructor_name": "Dr. John Smith",
        "instructor_email": "john.smith@university.edu",
        "registration_date": "2024-08-15T00:00:00.000Z",
        "status": "Active"
      }
    ]
  },
  "message": "Courses for student retrieved successfully using $lookup"
}
```

**Aggregation Pipeline**:
- Matches specific student
- Uses $lookup to join with registrations
- Uses $lookup to join with courses
- Uses $lookup to join with instructors
- Calculates total courses and credit hours

### Get Department Statistics

**Endpoint**: `GET /aggregations/department-stats`

**Description**: Provides enrollment statistics grouped by department.

**Response**:
```json
{
  "success": true,
  "count": 7,
  "data": [
    {
      "department": "Computer Science",
      "totalEnrollments": 12,
      "uniqueStudents": 6,
      "totalCourses": 4
    }
  ],
  "message": "Department statistics retrieved successfully"
}
```

### Get Registration Trends

**Endpoint**: `GET /aggregations/registration-trends`

**Description**: Shows registration patterns over time grouped by year, month, and status.

**Response**:
```json
{
  "success": true,
  "count": 3,
  "data": [
    {
      "year": 2024,
      "month": 8,
      "status": "Active",
      "count": 25
    }
  ],
  "message": "Registration trends retrieved successfully"
}
```

---

## Error Responses

### 400 Bad Request

Returned when request data is invalid.

```json
{
  "success": false,
  "message": "Error creating student",
  "error": "Student validation failed: email: Please provide a valid email"
}
```

### 404 Not Found

Returned when requested resource doesn't exist.

```json
{
  "success": false,
  "message": "Student not found"
}
```

### 500 Internal Server Error

Returned when server encounters an error.

```json
{
  "success": false,
  "message": "Error fetching students",
  "error": "Connection to database failed"
}
```

### Duplicate Key Error (11000)

Returned when unique constraint is violated.

```json
{
  "success": false,
  "message": "Student is already registered for this course (compound unique constraint)"
}
```

---

## Status Codes

| Code | Description |
|------|-------------|
| 200 | Success - Request completed successfully |
| 201 | Created - Resource created successfully |
| 400 | Bad Request - Invalid request data |
| 404 | Not Found - Resource not found |
| 500 | Internal Server Error - Server error |

---

## Data Validation Rules

### Student
- `student_id`: Required, unique, format: STU00000
- `name`: Required, min 2 characters
- `email`: Required, unique, valid email format
- `department`: Required, one of predefined departments
- `semester`: Required, number 1-8

### Instructor
- `instructor_id`: Required, unique, format: INS00000
- `name`: Required, min 2 characters
- `department`: Required, one of predefined departments
- `email`: Required, unique, valid email format

### Course
- `course_id`: Required, unique, format: XX000 (e.g., CS101)
- `course_title`: Required, min 3 characters
- `credit_hours`: Required, number 1-6
- `department`: Required, one of predefined departments
- `instructor_id`: Required, must reference existing instructor

### Registration
- `registration_id`: Required, unique
- `student_id`: Required, must reference existing student
- `course_id`: Required, must reference existing course
- `registration_date`: Required, valid date
- `status`: Required, one of: Active, Dropped, Completed, Pending
- **Compound unique constraint**: (student_id + course_id) must be unique

---

## Rate Limiting

Currently not implemented. For production, consider implementing:
- 100 requests per minute per IP
- 1000 requests per hour per IP

---

## Testing with cURL

### Create a Student
```bash
curl -X POST http://localhost:5000/api/students \
  -H "Content-Type: application/json" \
  -d '{
    "student_id": "STU00013",
    "name": "Test Student",
    "email": "test@student.edu",
    "department": "Computer Science",
    "semester": 1
  }'
```

### Get All Students
```bash
curl http://localhost:5000/api/students
```

### Get Students Per Course
```bash
curl http://localhost:5000/api/aggregations/students-per-course
```

### Get Student Courses
```bash
curl http://localhost:5000/api/aggregations/student-courses/STU00001
```

---

## Testing with PowerShell

### Get All Students
```powershell
Invoke-RestMethod -Uri "http://localhost:5000/api/students" -Method Get
```

### Create Student
```powershell
$body = @{
  student_id = "STU00013"
  name = "Test Student"
  email = "test@student.edu"
  department = "Computer Science"
  semester = 1
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:5000/api/students" -Method Post -Body $body -ContentType "application/json"
```

---

**API Version**: 1.0.0  
**Last Updated**: November 2024
