const DEPARTMENTS = [
  'Computer Science',
  'Software Engineering',
  'Data Science',
  'Electrical Engineering',
  'Mathematics',
  'Business Administration'
];

const REGISTRATION_STATUSES = ['Active', 'Completed', 'Dropped', 'Pending'];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

module.exports = {
  DEPARTMENTS,
  REGISTRATION_STATUSES,
  EMAIL_REGEX
};
