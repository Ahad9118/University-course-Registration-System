const express = require('express');
const router = express.Router();
const {
  getAllInstructors,
  getInstructorById,
  createInstructor,
  updateInstructor,
  deleteInstructor,
  getInstructorsByDepartment
} = require('../controllers/instructorController');

router.route('/')
  .get(getAllInstructors)
  .post(createInstructor);

router.route('/department/:dept')
  .get(getInstructorsByDepartment);

router.route('/:id')
  .get(getInstructorById)
  .put(updateInstructor)
  .delete(deleteInstructor);

module.exports = router;
