const Instructor = require('../models/Instructor');
const Course = require('../models/Course');

const getAllInstructors = async (req, res) => {
  try {
    const instructors = await Instructor.find().sort({ instructor_id: 1 });
    res.status(200).json({
      success: true,
      count: instructors.length,
      data: instructors
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching instructors',
      error: error.message
    });
  }
};

const getInstructorById = async (req, res) => {
  try {
    const instructor = await Instructor.findOne({ instructor_id: req.params.id.toUpperCase() });
    if (!instructor) {
      return res.status(404).json({ success: false, message: 'Instructor not found' });
    }
    res.status(200).json({ success: true, data: instructor });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching instructor', error: error.message });
  }
};

const createInstructor = async (req, res) => {
  try {
    const instructor = await Instructor.create(req.body);
    res.status(201).json({
      success: true,
      data: instructor,
      message: 'Instructor created successfully'
    });
  } catch (error) {
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern || {})[0] || 'record';
      return res.status(400).json({
        success: false,
        message: `An instructor with this ${field.replace('_', ' ')} already exists`
      });
    }
    res.status(400).json({
      success: false,
      message: error.message || 'Error creating instructor'
    });
  }
};

const updateInstructor = async (req, res) => {
  try {
    const { instructor_id, ...updates } = req.body;
    const instructor = await Instructor.findOneAndUpdate(
      { instructor_id: req.params.id.toUpperCase() },
      updates,
      { new: true, runValidators: true }
    );

    if (!instructor) {
      return res.status(404).json({ success: false, message: 'Instructor not found' });
    }

    res.status(200).json({
      success: true,
      data: instructor,
      message: 'Instructor updated successfully'
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Email already belongs to another instructor'
      });
    }
    res.status(400).json({
      success: false,
      message: error.message || 'Error updating instructor'
    });
  }
};

const deleteInstructor = async (req, res) => {
  try {
    const id = req.params.id.toUpperCase();
    const assignedCourses = await Course.countDocuments({ instructor_id: id });
    if (assignedCourses > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete instructor: currently assigned to ${assignedCourses} course(s). Reassign those courses first.`
      });
    }

    const instructor = await Instructor.findOneAndDelete({ instructor_id: id });
    if (!instructor) {
      return res.status(404).json({ success: false, message: 'Instructor not found' });
    }

    res.status(200).json({
      success: true,
      data: {},
      message: 'Instructor deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting instructor',
      error: error.message
    });
  }
};

const getInstructorsByDepartment = async (req, res) => {
  try {
    const instructors = await Instructor.find({ department: req.params.dept }).sort({ instructor_id: 1 });
    res.status(200).json({
      success: true,
      count: instructors.length,
      data: instructors
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching instructors by department',
      error: error.message
    });
  }
};

module.exports = {
  getAllInstructors,
  getInstructorById,
  createInstructor,
  updateInstructor,
  deleteInstructor,
  getInstructorsByDepartment
};
