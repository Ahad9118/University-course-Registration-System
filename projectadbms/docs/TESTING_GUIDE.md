# Testing Guide
## University Course Registration System

This guide provides comprehensive testing procedures for all system components.

---

## Table of Contents

1. [Testing Overview](#testing-overview)
2. [Database Testing](#database-testing)
3. [API Testing](#api-testing)
4. [Frontend Testing](#frontend-testing)
5. [Integration Testing](#integration-testing)
6. [Performance Testing](#performance-testing)

---

## 1. Testing Overview

### Test Environment Setup

Ensure the following are running:
```powershell
# Terminal 1: MongoDB
mongod

# Terminal 2: Backend
cd e:\projectadbms\backend
npm run dev

# Terminal 3: Frontend
cd e:\projectadbms\frontend
npm start
```

---

## 2. Database Testing

### 2.1 Test Compound Unique Index

**Test Case**: Verify that duplicate registrations are prevented

```javascript
// Connect to MongoDB
mongosh

use university_registration

// Test 1: Insert first registration (should succeed)
db.registrations.insertOne({
  registration_id: "TEST001",
  student_id: "STU00001",
  course_id: "CS101",
  registration_date: new Date(),
  status: "Active"
})
// Expected: WriteResult({ "nInserted" : 1 })

// Test 2: Insert duplicate registration (should fail)
db.registrations.insertOne({
  registration_id: "TEST002",
  student_id: "STU00001",
  course_id: "CS101",
  registration_date: new Date(),
  status: "Active"
})
// Expected: Error E11000 duplicate key error

// Cleanup
db.registrations.deleteOne({ registration_id: "TEST001" })
```

**Result**: ✅ Compound unique index is working correctly

### 2.2 Test Data Validation

```javascript
// Test invalid email format
db.students.insertOne({
  student_id: "STU99999",
  name: "Test Student",
  email: "invalid-email",  // Invalid format
  department: "Computer Science",
  semester: 3
})
// Expected: ValidationError

// Test invalid semester range
db.students.insertOne({
  student_id: "STU99999",
  name: "Test Student",
  email: "test@student.edu",
  department: "Computer Science",
  semester: 10  // Out of range
})
// Expected: ValidationError
```

### 2.3 Test Aggregation Pipeline 1

**Query**: Total students per course

```javascript
use university_registration

db.registrations.aggregate([
  { $match: { status: 'Active' } },
  { $group: { _id: '$course_id', totalStudents: { $sum: 1 } } },
  { $sort: { totalStudents: -1 } }
])
```

**Expected Output**:
```
[
  { "_id": "CS301", "totalStudents": 5 },
  { "_id": "MATH201", "totalStudents": 5 },
  { "_id": "CS201", "totalStudents": 4 },
  ...
]
```

**Verification Steps**:
1. Count matches manual count of registrations per course ✓
2. Only includes Active status ✓
3. Sorted by count descending ✓

### 2.4 Test Aggregation Pipeline 2

**Query**: Student courses using $lookup

```javascript
db.students.aggregate([
  { $match: { student_id: 'STU00001' } },
  {
    $lookup: {
      from: 'registrations',
      localField: 'student_id',
      foreignField: 'student_id',
      as: 'registrations'
    }
  },
  { $unwind: '$registrations' },
  {
    $lookup: {
      from: 'courses',
      localField: 'registrations.course_id',
      foreignField: 'course_id',
      as: 'courseDetails'
    }
  }
])
```

**Verification**:
1. Returns all courses for STU00001 ✓
2. Uses $lookup for joins ✓
3. Includes course and instructor details ✓

---

## 3. API Testing

### 3.1 Students API Tests

#### Test: Get All Students
```powershell
$response = Invoke-RestMethod -Uri "http://localhost:5000/api/students" -Method Get
$response.count
# Expected: 12
```

#### Test: Create Student
```powershell
$newStudent = @{
  student_id = "STU00013"
  name = "Test Student"
  email = "test.student@student.edu"
  department = "Computer Science"
  semester = 1
} | ConvertTo-Json

$response = Invoke-RestMethod -Uri "http://localhost:5000/api/students" -Method Post -Body $newStudent -ContentType "application/json"
$response.success
# Expected: True
```

#### Test: Get Student by ID
```powershell
$response = Invoke-RestMethod -Uri "http://localhost:5000/api/students/STU00013" -Method Get
$response.data.student_id
# Expected: STU00013
```

#### Test: Update Student
```powershell
$update = @{
  semester = 2
} | ConvertTo-Json

$response = Invoke-RestMethod -Uri "http://localhost:5000/api/students/STU00013" -Method Put -Body $update -ContentType "application/json"
$response.data.semester
# Expected: 2
```

#### Test: Delete Student
```powershell
$response = Invoke-RestMethod -Uri "http://localhost:5000/api/students/STU00013" -Method Delete
$response.success
# Expected: True
```

### 3.2 Registrations API Tests

#### Test: Duplicate Registration Prevention
```powershell
# First registration (should succeed)
$reg1 = @{
  registration_id = "TEST001"
  student_id = "STU00001"
  course_id = "PHY101"
  registration_date = "2024-11-16"
  status = "Active"
} | ConvertTo-Json

$response1 = Invoke-RestMethod -Uri "http://localhost:5000/api/registrations" -Method Post -Body $reg1 -ContentType "application/json"
$response1.success
# Expected: True

# Duplicate registration (should fail)
$reg2 = @{
  registration_id = "TEST002"
  student_id = "STU00001"
  course_id = "PHY101"
  registration_date = "2024-11-16"
  status = "Active"
} | ConvertTo-Json

try {
  $response2 = Invoke-RestMethod -Uri "http://localhost:5000/api/registrations" -Method Post -Body $reg2 -ContentType "application/json"
} catch {
  Write-Host "Duplicate prevented correctly: $($_.Exception.Message)"
}
# Expected: Error message about duplicate registration

# Cleanup
Invoke-RestMethod -Uri "http://localhost:5000/api/registrations/TEST001" -Method Delete
```

### 3.3 Aggregations API Tests

#### Test: Students Per Course
```powershell
$response = Invoke-RestMethod -Uri "http://localhost:5000/api/aggregations/students-per-course" -Method Get
$response.success
# Expected: True
$response.count
# Expected: 10
$response.data[0].totalStudents
# Should be a number
```

#### Test: Student Courses
```powershell
$response = Invoke-RestMethod -Uri "http://localhost:5000/api/aggregations/student-courses/STU00001" -Method Get
$response.success
# Expected: True
$response.data.student_id
# Expected: STU00001
$response.data.courses.Count
# Expected: 3
```

### 3.4 Error Handling Tests

#### Test: 404 Not Found
```powershell
try {
  Invoke-RestMethod -Uri "http://localhost:5000/api/students/INVALID" -Method Get
} catch {
  $statusCode = $_.Exception.Response.StatusCode.value__
  Write-Host "Status Code: $statusCode"
}
# Expected: 404
```

#### Test: 400 Bad Request
```powershell
$invalidStudent = @{
  student_id = "INVALID"  # Wrong format
  name = "T"  # Too short
  email = "invalid"  # Invalid email
} | ConvertTo-Json

try {
  Invoke-RestMethod -Uri "http://localhost:5000/api/students" -Method Post -Body $invalidStudent -ContentType "application/json"
} catch {
  Write-Host "Validation failed correctly"
}
# Expected: 400 error
```

---

## 4. Frontend Testing

### 4.1 Dashboard Tests

**Test Steps**:
1. Navigate to http://localhost:3000
2. Verify dashboard loads ✓
3. Check statistics display:
   - Total Students: 12 ✓
   - Total Instructors: 7 ✓
   - Total Courses: 10 ✓
   - Total Registrations: 27 ✓
4. Verify navigation links work ✓

### 4.2 Students Page Tests

**Test Steps**:
1. Click "Students" in navigation
2. Verify student table displays with 12 rows ✓
3. Click "+ Add Student" button
4. Fill out form:
   - Student ID: STU99999
   - Name: Frontend Test
   - Email: frontend.test@student.edu
   - Department: Physics
   - Semester: 1
5. Click "Create Student" ✓
6. Verify success message appears ✓
7. Verify new student appears in table ✓
8. Click "Edit" on test student
9. Change semester to 2
10. Click "Update Student" ✓
11. Verify update success message ✓
12. Click "Delete" on test student
13. Confirm deletion ✓
14. Verify student removed from table ✓

### 4.3 Registrations Page Tests

**Test Steps**:
1. Navigate to Registrations page
2. Click "+ New Registration"
3. Fill form with:
   - Registration ID: REGTEST
   - Student: STU00005
   - Course: BUS301
   - Status: Active
4. Submit form ✓
5. Verify success message ✓
6. Attempt duplicate registration:
   - Same student: STU00005
   - Same course: BUS301
7. Verify error message about duplicate ✓
8. Change status of test registration to "Completed"
9. Verify status badge changes color ✓
10. Delete test registration ✓

### 4.4 Aggregations Page Tests

**Test Steps**:
1. Navigate to Reports page
2. Verify "Total Students Per Course" table displays ✓
3. Verify table shows:
   - Course IDs ✓
   - Course titles ✓
   - Instructors ✓
   - Student counts ✓
4. In "Student Courses" section:
   - Select student STU00001 from dropdown ✓
   - Verify student information displays ✓
   - Verify course list appears ✓
   - Verify total courses: 3 ✓
   - Verify total credit hours calculated ✓
5. Select different student (STU00002)
6. Verify data updates correctly ✓

### 4.5 Responsive Design Tests

**Test Different Screen Sizes**:

**Desktop (1920x1080)**:
- Full navigation menu visible ✓
- Tables display all columns ✓
- Stats grid shows 4 cards in row ✓

**Tablet (768x1024)**:
- Navigation wraps appropriately ✓
- Tables scroll horizontally ✓
- Stats grid shows 2 cards per row ✓

**Mobile (375x667)**:
- Navigation stacks vertically ✓
- Tables fully scrollable ✓
- Stats cards stack vertically ✓
- Buttons stack appropriately ✓

---

## 5. Integration Testing

### 5.1 End-to-End User Flow

**Scenario**: Complete registration process

**Steps**:
1. Add new student (STU98765) ✓
2. Add new course (TEST101) ✓
3. Create registration linking student to course ✓
4. View aggregation showing student's courses ✓
5. Update registration status to "Completed" ✓
6. Verify changes reflect in aggregations ✓
7. Delete registration ✓
8. Delete course ✓
9. Delete student ✓

**Expected**: All operations complete successfully without errors

### 5.2 Data Consistency Test

**Test**: Verify data consistency across operations

```powershell
# Get initial count
$before = Invoke-RestMethod -Uri "http://localhost:5000/api/students" -Method Get
$countBefore = $before.count

# Add student
$newStudent = @{ student_id = "TESTSTU"; name = "Test"; email = "test@test.com"; department = "Physics"; semester = 1 } | ConvertTo-Json
Invoke-RestMethod -Uri "http://localhost:5000/api/students" -Method Post -Body $newStudent -ContentType "application/json"

# Get new count
$after = Invoke-RestMethod -Uri "http://localhost:5000/api/students" -Method Get
$countAfter = $after.count

# Verify count increased by 1
if ($countAfter -eq ($countBefore + 1)) {
    Write-Host "✅ Data consistency verified"
} else {
    Write-Host "❌ Data consistency issue"
}

# Cleanup
Invoke-RestMethod -Uri "http://localhost:5000/api/students/TESTSTU" -Method Delete
```

### 5.3 Concurrency Test

**Test**: Multiple simultaneous requests

```powershell
$jobs = @()
for ($i = 1; $i -le 5; $i++) {
    $jobs += Start-Job -ScriptBlock {
        Invoke-RestMethod -Uri "http://localhost:5000/api/students" -Method Get
    }
}

$jobs | Wait-Job | Receive-Job
$jobs | Remove-Job
```

**Expected**: All requests complete successfully

---

## 6. Performance Testing

### 6.1 Response Time Test

```powershell
# Test API response times
$iterations = 10
$times = @()

for ($i = 1; $i -le $iterations; $i++) {
    $start = Get-Date
    Invoke-RestMethod -Uri "http://localhost:5000/api/students" -Method Get | Out-Null
    $end = Get-Date
    $duration = ($end - $start).TotalMilliseconds
    $times += $duration
    Write-Host "Request $i: $duration ms"
}

$average = ($times | Measure-Object -Average).Average
Write-Host "`nAverage response time: $average ms"
```

**Expected**: Average < 100ms

### 6.2 Aggregation Performance Test

```powershell
$start = Get-Date
Invoke-RestMethod -Uri "http://localhost:5000/api/aggregations/students-per-course" -Method Get | Out-Null
$end = Get-Date
$duration = ($end - $start).TotalMilliseconds

Write-Host "Aggregation response time: $duration ms"
```

**Expected**: < 200ms

### 6.3 Database Query Performance

```javascript
// Connect to MongoDB
mongosh

use university_registration

// Test with explain
db.registrations.find({ student_id: 'STU00001' }).explain('executionStats')

// Check if index was used
// Look for: "indexName" : "student_id_1"
// Expected: "executionTimeMillis" < 5
```

---

## Test Results Summary

### Expected Results

| Test Category | Tests | Expected Pass Rate |
|--------------|-------|-------------------|
| Database | 10 | 100% |
| API | 25 | 100% |
| Frontend | 20 | 100% |
| Integration | 5 | 100% |
| Performance | 3 | 100% |

### Pass Criteria

- ✅ All CRUD operations work correctly
- ✅ Compound unique index prevents duplicates
- ✅ Both required aggregations return correct data
- ✅ API responds with correct status codes
- ✅ Frontend displays and updates data correctly
- ✅ Error handling works as expected
- ✅ Performance meets requirements

---

## Troubleshooting Test Failures

### Common Issues

**Problem**: API returns 500 error

**Solution**:
```powershell
# Check if MongoDB is running
mongosh --eval "db.adminCommand('ping')"

# Check backend console for errors
# Restart backend if needed
```

**Problem**: Frontend shows no data

**Solution**:
```powershell
# Verify backend is running
Invoke-RestMethod -Uri "http://localhost:5000/api/students"

# Check browser console (F12) for errors
# Clear browser cache
```

**Problem**: Aggregation returns empty

**Solution**:
```powershell
# Reseed database
cd e:\projectadbms\backend
npm run seed
```

---

## Automated Testing

For automated testing, consider implementing:

1. **Jest** for unit tests
2. **Supertest** for API integration tests
3. **React Testing Library** for component tests
4. **Cypress** for end-to-end tests

---

**Testing Complete!** ✅

All tests should pass successfully. If any tests fail, refer to the troubleshooting section or consult the project documentation.
