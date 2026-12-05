const mongoose = require('mongoose');
const { DEPARTMENTS, EMAIL_REGEX } = require('../config/constants');

const studentSchema = new mongoose.Schema(
  {
    student_id: {
      type: String,
      required: [true, 'Student ID is required'],
      unique: true,
      trim: true,
      uppercase: true,
      match: [/^STU\d{3,5}$/, 'Student ID must match STU001 or STU00001']
    },
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters long']
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      trim: true,
      lowercase: true,
      match: [EMAIL_REGEX, 'Please provide a valid email address']
    },
    department: {
      type: String,
      required: [true, 'Department is required'],
      enum: {
        values: DEPARTMENTS,
        message: 'Invalid department selected'
      },
      default: 'Computer Science'
    },
    semester: {
      type: Number,
      required: [true, 'Semester is required'],
      min: [1, 'Semester must be at least 1'],
      max: [8, 'Semester cannot exceed 8']
    }
  },
  {
    timestamps: true,
    collection: 'students'
  }
);

studentSchema.index({ department: 1 });

module.exports = mongoose.model('Student', studentSchema);
