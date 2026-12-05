const Student = require('../models/Student');
const Registration = require('../models/Registration');

const getAllStudents = async (req, res) => {
  try {
    const students = await Student.find().sort({ student_id: 1 });
    res.status(200).json({
      success: true,
      count: students.length,
      data: students
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching students',
      error: error.message
    });
  }
};

const getStudentById = async (req, res) => {
  try {
    const student = await Student.findOne({ student_id: req.params.id.toUpperCase() });
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }
    res.status(200).json({ success: true, data: student });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching student', error: error.message });
  }
};

const createStudent = async (req, res) => {
  try {
    const student = await Student.create(req.body);
    res.status(201).json({
      success: true,
      data: student,
      message: 'Student created successfully'
    });
  } catch (error) {
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern || {})[0] || 'record';
      return res.status(400).json({
        success: false,
        message: `A student with this ${field.replace('_', ' ')} already exists`
      });
    }
    res.status(400).json({
      success: false,
      message: error.message || 'Error creating student'
    });
  }
};

const updateStudent = async (req, res) => {
  try {
    const { student_id, ...updates } = req.body;
    const student = await Student.findOneAndUpdate(
      { student_id: req.params.id.toUpperCase() },
      updates,
      { new: true, runValidators: true }
    );

    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    res.status(200).json({
      success: true,
      data: student,
      message: 'Student updated successfully'
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Email already belongs to another student'
      });
    }
    res.status(400).json({
      success: false,
      message: error.message || 'Error updating student'
    });
  }
};

const deleteStudent = async (req, res) => {
  try {
    const id = req.params.id.toUpperCase();
    const student = await Student.findOneAndDelete({ student_id: id });

    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    await Registration.deleteMany({ student_id: id });

    res.status(200).json({
      success: true,
      data: {},
      message: 'Student and associated registrations deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting student',
      error: error.message
    });
  }
};

const getStudentsByDepartment = async (req, res) => {
  try {
    const students = await Student.find({ department: req.params.dept }).sort({ student_id: 1 });
    res.status(200).json({
      success: true,
      count: students.length,
      data: students
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching students by department',
      error: error.message
    });
  }
};

module.exports = {
  getAllStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
  getStudentsByDepartment
};
