const Registration = require('../models/Registration');
const Student = require('../models/Student');
const Course = require('../models/Course');

const generateNextRegistrationId = async () => {
  const latest = await Registration.findOne({ registration_id: /^REG\d+$/ })
    .sort({ registration_id: -1 })
    .select('registration_id')
    .lean();

  if (!latest) return 'REG00001';
  const num = parseInt(latest.registration_id.replace('REG', ''), 10) || 0;
  return `REG${String(num + 1).padStart(5, '0')}`;
};

const getAllRegistrations = async (req, res) => {
  try {
    const registrations = await Registration.aggregate([
      {
        $lookup: {
          from: 'students',
          localField: 'student_id',
          foreignField: 'student_id',
          as: 'student'
        }
      },
      {
        $lookup: {
          from: 'courses',
          localField: 'course_id',
          foreignField: 'course_id',
          as: 'course'
        }
      },
      { $unwind: { path: '$student', preserveNullAndEmptyArrays: true } },
      { $unwind: { path: '$course', preserveNullAndEmptyArrays: true } },
      {
        $addFields: {
          student_name: { $ifNull: ['$student.name', 'Unknown Student'] },
          student_department: { $ifNull: ['$student.department', ''] },
          course_title: { $ifNull: ['$course.course_title', 'Unknown Course'] },
          credit_hours: { $ifNull: ['$course.credit_hours', 0] }
        }
      },
      { $project: { student: 0, course: 0 } },
      { $sort: { registration_date: -1, registration_id: -1 } }
    ]);

    res.status(200).json({
      success: true,
      count: registrations.length,
      data: registrations
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching registrations',
      error: error.message
    });
  }
};

const getRegistrationById = async (req, res) => {
  try {
    const registration = await Registration.findOne({ registration_id: req.params.id.toUpperCase() });
    if (!registration) {
      return res.status(404).json({ success: false, message: 'Registration not found' });
    }
    res.status(200).json({ success: true, data: registration });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching registration', error: error.message });
  }
};

const createRegistration = async (req, res) => {
  try {
    const studentId = (req.body.student_id || '').trim().toUpperCase();
    const courseId = (req.body.course_id || '').trim().toUpperCase();

    const [student, course] = await Promise.all([
      Student.findOne({ student_id: studentId }),
      Course.findOne({ course_id: courseId })
    ]);

    if (!student) {
      return res.status(400).json({
        success: false,
        message: `Student ${studentId || '(empty)'} does not exist`
      });
    }
    if (!course) {
      return res.status(400).json({
        success: false,
        message: `Course ${courseId || '(empty)'} does not exist`
      });
    }

    const payload = {
      ...req.body,
      registration_id: req.body.registration_id
        ? req.body.registration_id.trim().toUpperCase()
        : await generateNextRegistrationId(),
      student_id: studentId,
      course_id: courseId
    };

    const registration = await Registration.create(payload);
    res.status(201).json({
      success: true,
      data: registration,
      message: 'Registration created successfully'
    });
  } catch (error) {
    if (error.code === 11000) {
      if (error.keyPattern && error.keyPattern.student_id && error.keyPattern.course_id) {
        return res.status(400).json({
          success: false,
          message: 'Duplicate registration rejected: this student is already registered for this course.'
        });
      }
      return res.status(400).json({
        success: false,
        message: 'Registration ID already exists'
      });
    }
    res.status(400).json({
      success: false,
      message: error.message || 'Error creating registration'
    });
  }
};

const updateRegistration = async (req, res) => {
  try {
    const { registration_id, ...updates } = req.body;

    if (updates.student_id) {
      const student = await Student.findOne({ student_id: updates.student_id.toUpperCase() });
      if (!student) {
        return res.status(400).json({
          success: false,
          message: `Student ${updates.student_id} does not exist`
        });
      }
    }

    if (updates.course_id) {
      const course = await Course.findOne({ course_id: updates.course_id.toUpperCase() });
      if (!course) {
        return res.status(400).json({
          success: false,
          message: `Course ${updates.course_id} does not exist`
        });
      }
    }

    const registration = await Registration.findOneAndUpdate(
      { registration_id: req.params.id.toUpperCase() },
      updates,
      { new: true, runValidators: true }
    );

    if (!registration) {
      return res.status(404).json({ success: false, message: 'Registration not found' });
    }

    res.status(200).json({
      success: true,
      data: registration,
      message: 'Registration updated successfully'
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Duplicate registration rejected: this student is already registered for this course.'
      });
    }
    res.status(400).json({
      success: false,
      message: error.message || 'Error updating registration'
    });
  }
};

const deleteRegistration = async (req, res) => {
  try {
    const registration = await Registration.findOneAndDelete({
      registration_id: req.params.id.toUpperCase()
    });

    if (!registration) {
      return res.status(404).json({ success: false, message: 'Registration not found' });
    }

    res.status(200).json({
      success: true,
      data: {},
      message: 'Registration deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting registration',
      error: error.message
    });
  }
};

const getRegistrationsByStudent = async (req, res) => {
  try {
    const registrations = await Registration.find({ student_id: req.params.id.toUpperCase() });
    res.status(200).json({
      success: true,
      count: registrations.length,
      data: registrations
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching registrations by student',
      error: error.message
    });
  }
};

const getRegistrationsByCourse = async (req, res) => {
  try {
    const registrations = await Registration.find({ course_id: req.params.id.toUpperCase() });
    res.status(200).json({
      success: true,
      count: registrations.length,
      data: registrations
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching registrations by course',
      error: error.message
    });
  }
};

const getRegistrationsByStatus = async (req, res) => {
  try {
    const registrations = await Registration.find({ status: req.params.status });
    res.status(200).json({
      success: true,
      count: registrations.length,
      data: registrations
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching registrations by status',
      error: error.message
    });
  }
};

module.exports = {
  getAllRegistrations,
  getRegistrationById,
  createRegistration,
  updateRegistration,
  deleteRegistration,
  getRegistrationsByStudent,
  getRegistrationsByCourse,
  getRegistrationsByStatus
};
