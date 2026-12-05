const Registration = require('../models/Registration');
const Student = require('../models/Student');

/**
 * REQUIRED AGGREGATION 1: Total students enrolled per course
 * Groups active registrations by course_id and joins course + instructor details.
 */
const getTotalStudentsPerCourse = async (req, res) => {
  try {
    const result = await Registration.aggregate([
      { $match: { status: 'Active' } },
      {
        $group: {
          _id: '$course_id',
          totalStudents: { $sum: 1 },
          students: { $push: '$student_id' }
        }
      },
      {
        $lookup: {
          from: 'courses',
          localField: '_id',
          foreignField: 'course_id',
          as: 'courseDetails'
        }
      },
      { $unwind: { path: '$courseDetails', preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: 'instructors',
          localField: 'courseDetails.instructor_id',
          foreignField: 'instructor_id',
          as: 'instructorDetails'
        }
      },
      { $unwind: { path: '$instructorDetails', preserveNullAndEmptyArrays: true } },
      {
        $project: {
          _id: 0,
          course_id: '$_id',
          course_title: '$courseDetails.course_title',
          credit_hours: '$courseDetails.credit_hours',
          department: '$courseDetails.department',
          instructor_name: { $ifNull: ['$instructorDetails.name', 'Unassigned'] },
          totalStudents: 1,
          students: 1
        }
      },
      { $sort: { totalStudents: -1, course_id: 1 } }
    ]);

    res.status(200).json({
      success: true,
      count: result.length,
      data: result
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error retrieving students per course',
      error: error.message
    });
  }
};

/**
 * REQUIRED AGGREGATION 2: List all courses registered by a specific student using $lookup
 * Properly returns an empty courses array when the student has 0 registrations.
 */
const getCoursesByStudent = async (req, res) => {
  try {
    const studentId = (req.params.student_id || '').trim().toUpperCase();
    if (!studentId) {
      return res.status(400).json({ success: false, message: 'Student ID is required' });
    }

    const result = await Student.aggregate([
      { $match: { student_id: studentId } },
      {
        $lookup: {
          from: 'registrations',
          localField: 'student_id',
          foreignField: 'student_id',
          as: 'registrations'
        }
      },
      { $unwind: { path: '$registrations', preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: 'courses',
          localField: 'registrations.course_id',
          foreignField: 'course_id',
          as: 'courseDetails'
        }
      },
      { $unwind: { path: '$courseDetails', preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: 'instructors',
          localField: 'courseDetails.instructor_id',
          foreignField: 'instructor_id',
          as: 'instructorDetails'
        }
      },
      { $unwind: { path: '$instructorDetails', preserveNullAndEmptyArrays: true } },
      {
        $group: {
          _id: '$_id',
          student_id: { $first: '$student_id' },
          name: { $first: '$name' },
          email: { $first: '$email' },
          department: { $first: '$department' },
          semester: { $first: '$semester' },
          rawCourses: {
            $push: {
              registration_id: '$registrations.registration_id',
              course_id: '$courseDetails.course_id',
              course_title: '$courseDetails.course_title',
              credit_hours: '$courseDetails.credit_hours',
              department: '$courseDetails.department',
              instructor_name: '$instructorDetails.name',
              registration_date: '$registrations.registration_date',
              status: '$registrations.status'
            }
          }
        }
      },
      {
        $project: {
          _id: 0,
          student_id: 1,
          name: 1,
          email: 1,
          department: 1,
          semester: 1,
          courses: {
            $filter: {
              input: '$rawCourses',
              as: 'c',
              cond: { $ne: ['$$c.registration_id', null] }
            }
          }
        }
      },
      {
        $addFields: {
          totalCourses: { $size: '$courses' },
          totalCreditHours: { $sum: '$courses.credit_hours' }
        }
      }
    ]);

    if (result.length === 0) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    res.status(200).json({
      success: true,
      data: result[0]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error retrieving courses for student',
      error: error.message
    });
  }
};

/**
 * Department-wise enrollment statistics
 */
const getDepartmentStats = async (req, res) => {
  try {
    const result = await Registration.aggregate([
      { $match: { status: 'Active' } },
      {
        $lookup: {
          from: 'courses',
          localField: 'course_id',
          foreignField: 'course_id',
          as: 'courseDetails'
        }
      },
      { $unwind: '$courseDetails' },
      {
        $group: {
          _id: '$courseDetails.department',
          totalEnrollments: { $sum: 1 },
          uniqueStudents: { $addToSet: '$student_id' },
          uniqueCourses: { $addToSet: '$course_id' }
        }
      },
      {
        $project: {
          _id: 0,
          department: '$_id',
          totalEnrollments: 1,
          uniqueStudents: { $size: '$uniqueStudents' },
          totalCourses: { $size: '$uniqueCourses' }
        }
      },
      { $sort: { totalEnrollments: -1 } }
    ]);

    res.status(200).json({
      success: true,
      count: result.length,
      data: result
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error retrieving department statistics',
      error: error.message
    });
  }
};

module.exports = {
  getTotalStudentsPerCourse,
  getCoursesByStudent,
  getDepartmentStats
};
