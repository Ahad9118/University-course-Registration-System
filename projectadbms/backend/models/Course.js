const mongoose = require('mongoose');
const { DEPARTMENTS } = require('../config/constants');

const courseSchema = new mongoose.Schema(
  {
    course_id: {
      type: String,
      required: [true, 'Course ID is required'],
      unique: true,
      trim: true,
      uppercase: true,
      match: [/^[A-Z]{2,4}\d{3}$/, 'Course ID must be in format CS101']
    },
    course_title: {
      type: String,
      required: [true, 'Course title is required'],
      trim: true,
      minlength: [3, 'Course title must be at least 3 characters long']
    },
    credit_hours: {
      type: Number,
      required: [true, 'Credit hours are required'],
      min: [1, 'Credit hours must be at least 1'],
      max: [6, 'Credit hours cannot exceed 6']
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
    instructor_id: {
      type: String,
      required: [true, 'Instructor ID is required'],
      trim: true,
      uppercase: true
    }
  },
  {
    timestamps: true,
    collection: 'courses'
  }
);

courseSchema.index({ instructor_id: 1 });
courseSchema.index({ department: 1 });

module.exports = mongoose.model('Course', courseSchema);
