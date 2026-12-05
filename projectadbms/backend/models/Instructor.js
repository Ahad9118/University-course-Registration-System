const mongoose = require('mongoose');
const { DEPARTMENTS, EMAIL_REGEX } = require('../config/constants');

const instructorSchema = new mongoose.Schema(
  {
    instructor_id: {
      type: String,
      required: [true, 'Instructor ID is required'],
      unique: true,
      trim: true,
      uppercase: true,
      match: [/^INS\d{3,5}$/, 'Instructor ID must match INS001 or INS00001']
    },
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters long']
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
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      trim: true,
      lowercase: true,
      match: [EMAIL_REGEX, 'Please provide a valid email address']
    }
  },
  {
    timestamps: true,
    collection: 'instructors'
  }
);

instructorSchema.index({ department: 1 });

module.exports = mongoose.model('Instructor', instructorSchema);
