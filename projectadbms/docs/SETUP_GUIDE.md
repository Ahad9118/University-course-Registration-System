# Setup Guide
## University Course Registration System

This guide will walk you through setting up the complete system from scratch.

---

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [System Requirements](#system-requirements)
3. [MongoDB Installation](#mongodb-installation)
4. [Node.js Installation](#nodejs-installation)
5. [Project Setup](#project-setup)
6. [Database Initialization](#database-initialization)
7. [Running the Application](#running-the-application)
8. [Verification](#verification)
9. [Troubleshooting](#troubleshooting)

---

## 1. Prerequisites

Before starting, ensure you have:
- Administrator access to your computer
- Internet connection for downloading packages
- Basic knowledge of command line/PowerShell
- Text editor (VS Code recommended)

---

## 2. System Requirements

### Minimum Requirements
- **OS**: Windows 10/11, macOS 10.15+, or Linux
- **RAM**: 4GB (8GB recommended)
- **Disk Space**: 2GB free space
- **Processor**: Dual-core 2.0GHz+

### Software Versions
- **Node.js**: v14.0.0 or higher
- **MongoDB**: v4.4.0 or higher
- **npm**: v6.0.0 or higher

---

## 3. MongoDB Installation

### Windows Installation

1. **Download MongoDB**
   - Visit: https://www.mongodb.com/try/download/community
   - Select: MongoDB Community Server
   - Version: Latest (6.0+)
   - Platform: Windows
   - Package: MSI

2. **Install MongoDB**
   ```powershell
   # Run the downloaded MSI installer
   # Choose "Complete" installation
   # Check "Install MongoDB as a Service"
   # Check "Install MongoDB Compass" (GUI tool)
   ```

3. **Verify Installation**
   ```powershell
   mongod --version
   ```

4. **Start MongoDB Service**
   ```powershell
   # MongoDB should start automatically as a service
   # To manually start:
   net start MongoDB
   ```

### macOS Installation

```bash
# Using Homebrew
brew tap mongodb/brew
brew install mongodb-community@6.0

# Start MongoDB
brew services start mongodb-community@6.0

# Verify
mongod --version
```

### Linux Installation (Ubuntu)

```bash
# Import MongoDB public GPG key
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -

# Create list file
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list

# Update and install
sudo apt-get update
sudo apt-get install -y mongodb-org

# Start MongoDB
sudo systemctl start mongod
sudo systemctl enable mongod

# Verify
mongod --version
```

---

## 4. Node.js Installation

### Windows Installation

1. **Download Node.js**
   - Visit: https://nodejs.org/
   - Download: LTS version (recommended)

2. **Install Node.js**
   - Run the installer
   - Accept default settings
   - Ensure "Add to PATH" is checked

3. **Verify Installation**
   ```powershell
   node --version
   npm --version
   ```

### macOS Installation

```bash
# Using Homebrew
brew install node

# Verify
node --version
npm --version
```

### Linux Installation

```bash
# Using NodeSource repository
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Verify
node --version
npm --version
```

---

## 5. Project Setup

### Step 1: Navigate to Project Directory

```powershell
cd e:\projectadbms
```

### Step 2: Install Backend Dependencies

```powershell
cd backend
npm install
```

**Expected Output**:
```
added 150 packages in 30s
```

**Installed Packages**:
- express: Web framework
- mongoose: MongoDB ODM
- cors: CORS middleware
- dotenv: Environment variables
- body-parser: Request parsing
- nodemon: Development server (dev dependency)

### Step 3: Install Frontend Dependencies

```powershell
cd ..\frontend
npm install
```

**Expected Output**:
```
added 1500 packages in 120s
```

**Installed Packages**:
- react: UI library
- react-dom: React DOM rendering
- react-router-dom: Routing
- axios: HTTP client
- react-scripts: Build tools

### Step 4: Configure Environment Variables

The `.env` file is already created in `backend/.env`:

```
MONGODB_URI=mongodb://localhost:27017/university_registration
PORT=5000
NODE_ENV=development
```

**Optional**: Modify if needed:
- Change port if 5000 is in use
- Update MongoDB URI if using different host/port

---

## 6. Database Initialization

### Step 1: Ensure MongoDB is Running

```powershell
# Check if MongoDB service is running
# Windows:
net start MongoDB

# Or start mongod manually:
mongod
```

### Step 2: Initialize Database Structure

```powershell
cd e:\projectadbms\backend
npm run init-db
```

**Expected Output**:
```
🔄 Connecting to MongoDB...
✅ Connected to MongoDB
🗑️  Dropping existing collections...
🔨 Creating collections with indexes...
📊 Creating indexes...
✅ Database initialized successfully!
📝 Collections created:
   - students
   - instructors
   - courses
   - registrations (with compound unique index on student_id + course_id)
```

### Step 3: Seed Sample Data

```powershell
npm run seed
```

**Expected Output**:
```
🔄 Connecting to MongoDB...
✅ Connected to MongoDB
🗑️  Clearing existing data...
👨‍🏫 Seeding instructors...
✅ Inserted 7 instructors
👨‍🎓 Seeding students...
✅ Inserted 12 students
📚 Seeding courses...
✅ Inserted 10 courses
📝 Seeding registrations...
✅ Inserted 27 registrations

✅ Database seeded successfully!

📊 Summary:
   - Instructors: 7
   - Students: 12
   - Courses: 10
   - Registrations: 27
```

### Step 4: Verify Database

```powershell
# Connect to MongoDB shell
mongosh

# Switch to database
use university_registration

# Check collections
show collections

# Count documents
db.students.countDocuments()
db.instructors.countDocuments()
db.courses.countDocuments()
db.registrations.countDocuments()

# Verify compound unique index
db.registrations.getIndexes()
```

**Expected Results**:
- 4 collections: students, instructors, courses, registrations
- 12 students
- 7 instructors
- 10 courses
- 27 registrations
- Compound index visible on registrations collection

---

## 7. Running the Application

### Step 1: Start Backend Server

```powershell
cd e:\projectadbms\backend
npm run dev
```

**Expected Output**:
```
╔════════════════════════════════════════════════════════════╗
║  University Course Registration System - Backend Server   ║
║  Group 1 - Advanced Database Management Systems           ║
╠════════════════════════════════════════════════════════════╣
║  Server running on: http://localhost:5000                 ║
║  Environment: development                                  ║
║  Database: university_registration                         ║
╚════════════════════════════════════════════════════════════╝

✅ MongoDB Connected: localhost
📊 Database: university_registration
```

**Server is now running at**: http://localhost:5000

### Step 2: Start Frontend Application

**Open a NEW terminal/PowerShell window**:

```powershell
cd e:\projectadbms\frontend
npm start
```

**Expected Output**:
```
Compiled successfully!

You can now view university-registration-frontend in the browser.

  Local:            http://localhost:3000
  On Your Network:  http://192.168.1.X:3000

Note that the development build is not optimized.
To create a production build, use npm run build.

webpack compiled successfully
```

**Browser will automatically open**: http://localhost:3000

---

## 8. Verification

### 8.1 Backend Verification

#### Test API Root
```powershell
Invoke-RestMethod -Uri "http://localhost:5000" -Method Get
```

**Expected Response**:
```json
{
  "message": "Welcome to University Course Registration System API",
  "version": "1.0.0",
  "group": "Group 1",
  "database": "university_registration",
  "endpoints": {
    "students": "/api/students",
    "instructors": "/api/instructors",
    "courses": "/api/courses",
    "registrations": "/api/registrations",
    "aggregations": "/api/aggregations"
  }
}
```

#### Test Students Endpoint
```powershell
Invoke-RestMethod -Uri "http://localhost:5000/api/students" -Method Get
```

#### Test Aggregation Pipeline
```powershell
Invoke-RestMethod -Uri "http://localhost:5000/api/aggregations/students-per-course" -Method Get
```

### 8.2 Frontend Verification

1. **Open Browser**: http://localhost:3000

2. **Check Dashboard**:
   - Should display statistics (12 students, 7 instructors, etc.)
   - Should show system overview
   - Should have navigation menu

3. **Test Navigation**:
   - Click "Students" → Should show student list
   - Click "Instructors" → Should show instructor list
   - Click "Courses" → Should show course catalog
   - Click "Registrations" → Should show registration list
   - Click "Reports" → Should show aggregation reports

4. **Test CRUD Operations**:
   - Click "+ Add Student" button
   - Fill form and submit
   - Verify new student appears in list
   - Click "Edit" on a student
   - Modify data and save
   - Click "Delete" and confirm

5. **Test Aggregations**:
   - Go to Reports page
   - View "Total Students Per Course" table
   - Select a student from dropdown in "Student Courses" section
   - Verify course list displays with details

### 8.3 Database Verification

```powershell
# Connect to MongoDB
mongosh

# Use database
use university_registration

# Verify compound unique index
db.registrations.getIndexes()

# Should show index like:
# {
#   "v": 2,
#   "key": { "student_id": 1, "course_id": 1 },
#   "name": "student_id_1_course_id_1",
#   "unique": true
# }

# Test aggregation directly in MongoDB
db.registrations.aggregate([
  { $match: { status: 'Active' } },
  { $group: { _id: '$course_id', count: { $sum: 1 } } }
])
```

---

## 9. Troubleshooting

### Issue: MongoDB Connection Failed

**Error**: `Error: connect ECONNREFUSED 127.0.0.1:27017`

**Solution**:
```powershell
# Check if MongoDB is running
net start MongoDB

# Or start manually
mongod

# Check MongoDB status
mongosh --eval "db.adminCommand('ping')"
```

### Issue: Port 5000 Already in Use

**Error**: `Error: listen EADDRINUSE: address already in use :::5000`

**Solution**:
```powershell
# Find process using port 5000
netstat -ano | findstr :5000

# Kill the process (replace PID with actual process ID)
taskkill /PID <PID> /F

# Or change port in backend/.env:
PORT=5001
```

### Issue: Port 3000 Already in Use

**Error**: `Something is already running on port 3000`

**Solution**:
```powershell
# The React dev server will ask if you want to use another port
# Press 'Y' to use port 3001

# Or kill the process:
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

### Issue: npm install Fails

**Error**: Various npm errors

**Solution**:
```powershell
# Clear npm cache
npm cache clean --force

# Delete node_modules and package-lock.json
Remove-Item -Recurse -Force node_modules
Remove-Item package-lock.json

# Reinstall
npm install
```

### Issue: MongoDB Commands Not Found

**Error**: `mongod : The term 'mongod' is not recognized`

**Solution**:
```powershell
# Add MongoDB to PATH
# Default MongoDB bin location:
# C:\Program Files\MongoDB\Server\6.0\bin

# Add to PATH temporarily:
$env:Path += ";C:\Program Files\MongoDB\Server\6.0\bin"

# Or add permanently through System Environment Variables
```

### Issue: React App Shows Blank Page

**Solution**:
1. Check browser console for errors (F12)
2. Verify backend is running on port 5000
3. Check for CORS errors
4. Clear browser cache and reload

### Issue: Compound Unique Index Not Working

**Solution**:
```powershell
# Reconnect to MongoDB
mongosh

use university_registration

# Drop and recreate collection
db.registrations.drop()

# Rerun initialization
# In PowerShell:
cd e:\projectadbms\backend
npm run init-db
npm run seed
```

### Issue: Aggregation Queries Return Empty

**Solution**:
```powershell
# Verify data exists
mongosh

use university_registration

db.students.countDocuments()
db.registrations.countDocuments()

# If empty, reseed:
# In PowerShell:
npm run seed
```

---

## Quick Reference Commands

### Start Everything
```powershell
# Terminal 1 - MongoDB (if not running as service)
mongod

# Terminal 2 - Backend
cd e:\projectadbms\backend
npm run dev

# Terminal 3 - Frontend
cd e:\projectadbms\frontend
npm start
```

### Reset Database
```powershell
cd e:\projectadbms\backend
npm run init-db
npm run seed
```

### View Logs
```powershell
# Backend logs appear in the terminal where backend is running
# Frontend logs appear in browser console (F12)
```

### Stop Services
```powershell
# In each terminal, press: Ctrl+C
```

---

## Next Steps

After successful setup:

1. ✅ Review [API Documentation](API_DOCUMENTATION.md)
2. ✅ Read [Testing Guide](TESTING_GUIDE.md)
3. ✅ Explore the application features
4. ✅ Review [Project Report](PROJECT_REPORT.md)
5. ✅ Check [Deployment Guide](DEPLOYMENT_GUIDE.md) for production deployment

---

## Support

If you encounter issues not covered here:

1. Check MongoDB logs: `C:\Program Files\MongoDB\Server\6.0\log\mongod.log`
2. Check Node.js error messages in terminal
3. Review browser console for frontend errors
4. Verify all prerequisites are installed correctly
5. Consult with group members or instructor

---

**Setup Completed Successfully!** 🎉

You should now have:
- ✅ MongoDB running with sample data
- ✅ Backend API server running on port 5000
- ✅ Frontend React app running on port 3000
- ✅ All required indexes and constraints in place
- ✅ Sample data for testing

**Access the application**: http://localhost:3000
