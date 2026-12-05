const express = require('express');
const router = express.Router();
const {
  getTotalStudentsPerCourse,
  getCoursesByStudent,
  getDepartmentStats
} = require('../controllers/aggregationController');

router.get('/students-per-course', getTotalStudentsPerCourse);
router.get('/student-courses/:student_id', getCoursesByStudent);
router.get('/department-stats', getDepartmentStats);

module.exports = router;
