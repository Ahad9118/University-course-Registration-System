const express = require('express');
const router = express.Router();
const {
  getAllRegistrations,
  getRegistrationById,
  createRegistration,
  updateRegistration,
  deleteRegistration,
  getRegistrationsByStudent,
  getRegistrationsByCourse,
  getRegistrationsByStatus
} = require('../controllers/registrationController');

router.route('/')
  .get(getAllRegistrations)
  .post(createRegistration);

router.route('/student/:id')
  .get(getRegistrationsByStudent);

router.route('/course/:id')
  .get(getRegistrationsByCourse);

router.route('/status/:status')
  .get(getRegistrationsByStatus);

router.route('/:id')
  .get(getRegistrationById)
  .put(updateRegistration)
  .delete(deleteRegistration);

module.exports = router;
