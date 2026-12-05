const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { connectDB, getDBStatus } = require('./config/database');
const { seedDatabase } = require('./scripts/seedData');
const Student = require('./models/Student');
const Instructor = require('./models/Instructor');
const Course = require('./models/Course');
const Registration = require('./models/Registration');

const studentRoutes = require('./routes/studentRoutes');
const instructorRoutes = require('./routes/instructorRoutes');
const courseRoutes = require('./routes/courseRoutes');
const registrationRoutes = require('./routes/registrationRoutes');
const aggregationRoutes = require('./routes/aggregationRoutes');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res) => {
  res.json({
    name: 'University Course Registration System API',
    group: 'Group 1',
    database: getDBStatus().database,
    endpoints: {
      health: '/api/health',
      students: '/api/students',
      instructors: '/api/instructors',
      courses: '/api/courses',
      registrations: '/api/registrations',
      aggregations: '/api/aggregations'
    }
  });
});

app.get('/api/health', async (req, res) => {
  const db = getDBStatus();
  let counts = { students: 0, instructors: 0, courses: 0, registrations: 0 };

  if (db.connected) {
    const [students, instructors, courses, registrations] = await Promise.all([
      Student.countDocuments(),
      Instructor.countDocuments(),
      Course.countDocuments(),
      Registration.countDocuments()
    ]);
    counts = { students, instructors, courses, registrations };
  }

  res.status(db.connected ? 200 : 503).json({
    success: db.connected,
    database: db,
    counts
  });
});

app.use('/api/students', studentRoutes);
app.use('/api/instructors', instructorRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/registrations', registrationRoutes);
app.use('/api/aggregations', aggregationRoutes);

app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

app.use((err, req, res, next) => {
  console.error('Unhandled error:', err.message);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();
    const seedResult = await seedDatabase({ forceReset: false });
    if (seedResult.seeded) {
      console.log('Initial sample university data seeded automatically.');
    }

    app.listen(PORT, () => {
      console.log(`Server listening on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
};

if (require.main === module) {
  startServer();
}

module.exports = app;
