const mongoose = require('mongoose');
require('dotenv').config();

const { connectDB } = require('../config/database');
const { DEPARTMENTS, REGISTRATION_STATUSES } = require('../config/constants');
const Student = require('../models/Student');
const Instructor = require('../models/Instructor');
const Course = require('../models/Course');
const Registration = require('../models/Registration');

const schemas = {
  students: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['student_id', 'name', 'email', 'department', 'semester'],
      properties: {
        student_id: { bsonType: 'string', pattern: '^STU\\d{3,5}$' },
        name: { bsonType: 'string', minLength: 2 },
        email: { bsonType: 'string', pattern: '^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$' },
        department: { enum: DEPARTMENTS },
        semester: { bsonType: ['int', 'double', 'long'], minimum: 1, maximum: 8 }
      }
    }
  },
  instructors: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['instructor_id', 'name', 'department', 'email'],
      properties: {
        instructor_id: { bsonType: 'string', pattern: '^INS\\d{3,5}$' },
        name: { bsonType: 'string', minLength: 2 },
        department: { enum: DEPARTMENTS },
        email: { bsonType: 'string', pattern: '^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$' }
      }
    }
  },
  courses: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['course_id', 'course_title', 'credit_hours', 'department', 'instructor_id'],
      properties: {
        course_id: { bsonType: 'string', pattern: '^[A-Z]{2,4}\\d{3}$' },
        course_title: { bsonType: 'string', minLength: 3 },
        credit_hours: { bsonType: ['int', 'double', 'long'], minimum: 1, maximum: 6 },
        department: { enum: DEPARTMENTS },
        instructor_id: { bsonType: 'string' }
      }
    }
  },
  registrations: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['registration_id', 'student_id', 'course_id', 'registration_date', 'status'],
      properties: {
        registration_id: { bsonType: 'string', minLength: 3 },
        student_id: { bsonType: 'string', minLength: 3 },
        course_id: { bsonType: 'string', minLength: 3 },
        registration_date: { bsonType: 'date' },
        status: { enum: REGISTRATION_STATUSES }
      }
    }
  }
};

const applySchemaValidationAndIndexes = async () => {
  const db = mongoose.connection.db;
  const existing = await db.listCollections().toArray();
  const existingNames = new Set(existing.map((c) => c.name));

  for (const [name, validator] of Object.entries(schemas)) {
    if (!existingNames.has(name)) {
      await db.createCollection(name, { validator });
    } else {
      await db.command({ collMod: name, validator });
    }
  }

  await Promise.all([
    Student.syncIndexes(),
    Instructor.syncIndexes(),
    Course.syncIndexes(),
    Registration.syncIndexes()
  ]);
};

if (require.main === module) {
  (async () => {
    try {
      await connectDB();
      await Student.collection.drop().catch(() => {});
      await Instructor.collection.drop().catch(() => {});
      await Course.collection.drop().catch(() => {});
      await Registration.collection.drop().catch(() => {});

      await applySchemaValidationAndIndexes();
      console.log('Database collections, $jsonSchema validators, and indexes initialized.');
      process.exit(0);
    } catch (error) {
      console.error('Error initializing database:', error.message);
      process.exit(1);
    }
  })();
}

module.exports = { applySchemaValidationAndIndexes };
