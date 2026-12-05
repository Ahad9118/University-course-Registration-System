const express = require('express');
const router = express.Router();
const {
  getAllCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
  getCoursesByDepartment,
  getCoursesByInstructor
} = require('../controllers/courseController');

router.route('/')
  .get(getAllCourses)
  .post(createCourse);

router.route('/department/:dept')
  .get(getCoursesByDepartment);

router.route('/instructor/:id')
  .get(getCoursesByInstructor);

router.route('/:id')
  .get(getCourseById)
  .put(updateCourse)
  .delete(deleteCourse);

module.exports = router;
