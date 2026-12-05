const Course = require('../models/Course');
const Instructor = require('../models/Instructor');
const Registration = require('../models/Registration');

const getAllCourses = async (req, res) => {
  try {
    const courses = await Course.aggregate([
      {
        $lookup: {
          from: 'instructors',
          localField: 'instructor_id',
          foreignField: 'instructor_id',
          as: 'instructor'
        }
      },
      {
        $unwind: {
          path: '$instructor',
          preserveNullAndEmptyArrays: true
        }
      },
      {
        $addFields: {
          instructor_name: { $ifNull: ['$instructor.name', 'Unassigned'] }
        }
      },
      { $project: { instructor: 0 } },
      { $sort: { course_id: 1 } }
    ]);

    res.status(200).json({
      success: true,
      count: courses.length,
      data: courses
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching courses',
      error: error.message
    });
  }
};

const getCourseById = async (req, res) => {
  try {
    const course = await Course.findOne({ course_id: req.params.id.toUpperCase() });
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }
    res.status(200).json({ success: true, data: course });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching course', error: error.message });
  }
};

const createCourse = async (req, res) => {
  try {
    if (req.body.instructor_id) {
      const instructor = await Instructor.findOne({
        instructor_id: req.body.instructor_id.toUpperCase()
      });
      if (!instructor) {
        return res.status(400).json({
          success: false,
          message: `Instructor ${req.body.instructor_id} does not exist`
        });
      }
    }

    const course = await Course.create(req.body);
    res.status(201).json({
      success: true,
      data: course,
      message: 'Course created successfully'
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Course ID already exists'
      });
    }
    res.status(400).json({
      success: false,
      message: error.message || 'Error creating course'
    });
  }
};

const updateCourse = async (req, res) => {
  try {
    const { course_id, ...updates } = req.body;
    if (updates.instructor_id) {
      const instructor = await Instructor.findOne({
        instructor_id: updates.instructor_id.toUpperCase()
      });
      if (!instructor) {
        return res.status(400).json({
          success: false,
          message: `Instructor ${updates.instructor_id} does not exist`
        });
      }
    }

    const course = await Course.findOneAndUpdate(
      { course_id: req.params.id.toUpperCase() },
      updates,
      { new: true, runValidators: true }
    );

    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    res.status(200).json({
      success: true,
      data: course,
      message: 'Course updated successfully'
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || 'Error updating course'
    });
  }
};

const deleteCourse = async (req, res) => {
  try {
    const id = req.params.id.toUpperCase();
    const course = await Course.findOneAndDelete({ course_id: id });

    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    await Registration.deleteMany({ course_id: id });

    res.status(200).json({
      success: true,
      data: {},
      message: 'Course and associated registrations deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting course',
      error: error.message
    });
  }
};

const getCoursesByDepartment = async (req, res) => {
  try {
    const courses = await Course.find({ department: req.params.dept }).sort({ course_id: 1 });
    res.status(200).json({
      success: true,
      count: courses.length,
      data: courses
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching courses by department',
      error: error.message
    });
  }
};

const getCoursesByInstructor = async (req, res) => {
  try {
    const courses = await Course.find({ instructor_id: req.params.id.toUpperCase() }).sort({ course_id: 1 });
    res.status(200).json({
      success: true,
      count: courses.length,
      data: courses
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching courses by instructor',
      error: error.message
    });
  }
};

module.exports = {
  getAllCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
  getCoursesByDepartment,
  getCoursesByInstructor
};
