const mongoose = require('mongoose');
const { REGISTRATION_STATUSES } = require('../config/constants');

const registrationSchema = new mongoose.Schema(
  {
    registration_id: {
      type: String,
      required: [true, 'Registration ID is required'],
      unique: true,
      trim: true,
      uppercase: true
    },
    student_id: {
      type: String,
      required: [true, 'Student ID is required'],
      trim: true,
      uppercase: true
    },
    course_id: {
      type: String,
      required: [true, 'Course ID is required'],
      trim: true,
      uppercase: true
    },
    registration_date: {
      type: Date,
      default: Date.now,
      required: true
    },
    status: {
      type: String,
      required: [true, 'Status is required'],
      enum: {
        values: REGISTRATION_STATUSES,
        message: 'Status must be Active, Completed, Dropped, or Pending'
      },
      default: 'Active'
    }
  },
  {
    timestamps: true,
    collection: 'registrations'
  }
);

// Compound unique index prevents a student from registering for the same course twice
registrationSchema.index({ student_id: 1, course_id: 1 }, { unique: true });
registrationSchema.index({ student_id: 1 });
registrationSchema.index({ course_id: 1 });
registrationSchema.index({ status: 1 });

module.exports = mongoose.model('Registration', registrationSchema);
