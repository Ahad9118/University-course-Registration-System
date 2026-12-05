require('dotenv').config();
const { connectDB } = require('../config/database');
const { applySchemaValidationAndIndexes } = require('./initDatabase');
const Student = require('../models/Student');
const Instructor = require('../models/Instructor');
const Course = require('../models/Course');
const Registration = require('../models/Registration');

const SAMPLE_INSTRUCTORS = [
  { instructor_id: 'INS00001', name: 'Dr. Taheer Khan', department: 'Computer Science', email: 'taheer.khan@university.edu.pk' },
  { instructor_id: 'INS00002', name: 'Ms. Irsha Tariq', department: 'Computer Science', email: 'irsha.tariq@university.edu.pk' },
  { instructor_id: 'INS00003', name: 'Mr. Naveed Ahmed', department: 'Software Engineering', email: 'naveed.ahmed@university.edu.pk' },
  { instructor_id: 'INS00004', name: 'Dr. Abu Bakar', department: 'Computer Science', email: 'abu.bakar@university.edu.pk' },
  { instructor_id: 'INS00005', name: 'Mr. Sameer Raza', department: 'Data Science', email: 'sameer.raza@university.edu.pk' },
  { instructor_id: 'INS00006', name: 'Mr. Javaid Iqbal', department: 'Software Engineering', email: 'javaid.iqbal@university.edu.pk' },
  { instructor_id: 'INS00007', name: 'Mr. Saddam Hussain', department: 'Computer Science', email: 'saddam.hussain@university.edu.pk' },
  { instructor_id: 'INS00008', name: 'Mr. Usman Ali', department: 'Mathematics', email: 'usman.ali@university.edu.pk' },
  { instructor_id: 'INS00009', name: 'Ms. Rimsha Khalid', department: 'Data Science', email: 'rimsha.khalid@university.edu.pk' }
];

const SAMPLE_STUDENTS = [
  { student_id: 'STU00001', name: 'Zainab Naeem', email: 'zainab@student.edu.pk', department: 'Computer Science', semester: 3 },
  { student_id: 'STU00002', name: 'Ali Raza', email: 'ali.raza@student.edu.pk', department: 'Computer Science', semester: 5 },
  { student_id: 'STU00003', name: 'Ahmed Hassan', email: 'ahmed.hassan@student.edu.pk', department: 'Software Engineering', semester: 2 },
  { student_id: 'STU00004', name: 'Akram Malik', email: 'akram.malik@student.edu.pk', department: 'Computer Science', semester: 4 },
  { student_id: 'STU00005', name: 'Abdullah Tariq', email: 'abdullah.tariq@student.edu.pk', department: 'Data Science', semester: 6 },
  { student_id: 'STU00006', name: 'Usman Farooq', email: 'usman.farooq@student.edu.pk', department: 'Computer Science', semester: 1 },
  { student_id: 'STU00007', name: 'Sara Mahmood', email: 'sara.mahmood@student.edu.pk', department: 'Software Engineering', semester: 3 },
  { student_id: 'STU00008', name: 'Rabeeha Siddiqui', email: 'rabeeha@student.edu.pk', department: 'Computer Science', semester: 7 },
  { student_id: 'STU00009', name: 'Saima Noor', email: 'saima.noor@student.edu.pk', department: 'Data Science', semester: 4 },
  { student_id: 'STU00010', name: 'Ayesha Bilal', email: 'ayesha.bilal@student.edu.pk', department: 'Mathematics', semester: 2 },
  { student_id: 'STU00011', name: 'Amna Qureshi', email: 'amna.qureshi@student.edu.pk', department: 'Software Engineering', semester: 5 },
  { student_id: 'STU00012', name: 'Qandail Fatima', email: 'qandail@student.edu.pk', department: 'Computer Science', semester: 3 }
];

const SAMPLE_COURSES = [
  { course_id: 'CS101', course_title: 'Introduction to Programming', credit_hours: 3, department: 'Computer Science', instructor_id: 'INS00001' },
  { course_id: 'CS201', course_title: 'Data Structures & Algorithms', credit_hours: 4, department: 'Computer Science', instructor_id: 'INS00002' },
  { course_id: 'SE202', course_title: 'Software Engineering Principles', credit_hours: 3, department: 'Software Engineering', instructor_id: 'INS00003' },
  { course_id: 'CS301', course_title: 'Database Management Systems', credit_hours: 3, department: 'Computer Science', instructor_id: 'INS00004' },
  { course_id: 'DS302', course_title: 'Applied Data Analytics', credit_hours: 3, department: 'Data Science', instructor_id: 'INS00005' },
  { course_id: 'SE303', course_title: 'Web Engineering & APIs', credit_hours: 3, department: 'Software Engineering', instructor_id: 'INS00006' },
  { course_id: 'CS304', course_title: 'Human Computer Interaction', credit_hours: 3, department: 'Computer Science', instructor_id: 'INS00007' },
  { course_id: 'MTH201', course_title: 'Linear Algebra', credit_hours: 3, department: 'Mathematics', instructor_id: 'INS00008' },
  { course_id: 'DS306', course_title: 'Discrete Mathematics & Logic', credit_hours: 3, department: 'Data Science', instructor_id: 'INS00009' },
  { course_id: 'CS305', course_title: 'Operating Systems', credit_hours: 4, department: 'Computer Science', instructor_id: 'INS00001' }
];

const SAMPLE_REGISTRATIONS = [
  { registration_id: 'REG00001', student_id: 'STU00001', course_id: 'CS201', registration_date: new Date('2026-09-01'), status: 'Active' },
  { registration_id: 'REG00002', student_id: 'STU00001', course_id: 'CS301', registration_date: new Date('2026-09-01'), status: 'Active' },
  { registration_id: 'REG00003', student_id: 'STU00001', course_id: 'SE202', registration_date: new Date('2026-09-02'), status: 'Active' },
  { registration_id: 'REG00004', student_id: 'STU00002', course_id: 'CS301', registration_date: new Date('2026-09-01'), status: 'Active' },
  { registration_id: 'REG00005', student_id: 'STU00002', course_id: 'CS305', registration_date: new Date('2026-09-01'), status: 'Active' },
  { registration_id: 'REG00006', student_id: 'STU00002', course_id: 'SE303', registration_date: new Date('2026-09-02'), status: 'Active' },
  { registration_id: 'REG00007', student_id: 'STU00003', course_id: 'CS101', registration_date: new Date('2026-09-02'), status: 'Active' },
  { registration_id: 'REG00008', student_id: 'STU00003', course_id: 'SE202', registration_date: new Date('2026-09-02'), status: 'Active' },
  { registration_id: 'REG00009', student_id: 'STU00003', course_id: 'MTH201', registration_date: new Date('2026-09-03'), status: 'Active' },
  { registration_id: 'REG00010', student_id: 'STU00004', course_id: 'CS201', registration_date: new Date('2026-09-01'), status: 'Active' },
  { registration_id: 'REG00011', student_id: 'STU00004', course_id: 'CS301', registration_date: new Date('2026-09-01'), status: 'Active' },
  { registration_id: 'REG00012', student_id: 'STU00004', course_id: 'DS302', registration_date: new Date('2026-09-03'), status: 'Active' },
  { registration_id: 'REG00013', student_id: 'STU00005', course_id: 'DS302', registration_date: new Date('2026-09-02'), status: 'Active' },
  { registration_id: 'REG00014', student_id: 'STU00005', course_id: 'DS306', registration_date: new Date('2026-09-02'), status: 'Active' },
  { registration_id: 'REG00015', student_id: 'STU00006', course_id: 'CS101', registration_date: new Date('2026-09-01'), status: 'Active' },
  { registration_id: 'REG00016', student_id: 'STU00006', course_id: 'MTH201', registration_date: new Date('2026-09-01'), status: 'Active' },
  { registration_id: 'REG00017', student_id: 'STU00007', course_id: 'CS201', registration_date: new Date('2026-09-02'), status: 'Active' },
  { registration_id: 'REG00018', student_id: 'STU00007', course_id: 'SE202', registration_date: new Date('2026-09-02'), status: 'Active' },
  { registration_id: 'REG00019', student_id: 'STU00008', course_id: 'CS304', registration_date: new Date('2026-09-01'), status: 'Active' },
  { registration_id: 'REG00020', student_id: 'STU00008', course_id: 'CS301', registration_date: new Date('2026-09-01'), status: 'Completed' },
  { registration_id: 'REG00021', student_id: 'STU00009', course_id: 'DS302', registration_date: new Date('2026-09-03'), status: 'Active' },
  { registration_id: 'REG00022', student_id: 'STU00009', course_id: 'CS201', registration_date: new Date('2026-09-03'), status: 'Active' },
  { registration_id: 'REG00023', student_id: 'STU00010', course_id: 'MTH201', registration_date: new Date('2026-09-01'), status: 'Active' },
  { registration_id: 'REG00024', student_id: 'STU00010', course_id: 'DS306', registration_date: new Date('2026-09-02'), status: 'Active' },
  { registration_id: 'REG00025', student_id: 'STU00011', course_id: 'SE303', registration_date: new Date('2026-09-01'), status: 'Active' },
  { registration_id: 'REG00026', student_id: 'STU00011', course_id: 'CS301', registration_date: new Date('2026-09-01'), status: 'Active' },
  { registration_id: 'REG00027', student_id: 'STU00012', course_id: 'CS201', registration_date: new Date('2026-09-02'), status: 'Active' },
  { registration_id: 'REG00028', student_id: 'STU00012', course_id: 'CS304', registration_date: new Date('2026-09-02'), status: 'Pending' }
];

const seedDatabase = async ({ forceReset = false } = {}) => {
  await applySchemaValidationAndIndexes();

  if (!forceReset) {
    const [studentCount, instructorCount, courseCount, regCount] = await Promise.all([
      Student.countDocuments(),
      Instructor.countDocuments(),
      Course.countDocuments(),
      Registration.countDocuments()
    ]);

    if (studentCount + instructorCount + courseCount + regCount > 0) {
      return { seeded: false, reason: 'Database already contains data' };
    }
  } else {
    await Promise.all([
      Student.deleteMany({}),
      Instructor.deleteMany({}),
      Course.deleteMany({}),
      Registration.deleteMany({})
    ]);
  }

  await Instructor.insertMany(SAMPLE_INSTRUCTORS);
  await Student.insertMany(SAMPLE_STUDENTS);
  await Course.insertMany(SAMPLE_COURSES);
  await Registration.insertMany(SAMPLE_REGISTRATIONS);

  return {
    seeded: true,
    counts: {
      instructors: SAMPLE_INSTRUCTORS.length,
      students: SAMPLE_STUDENTS.length,
      courses: SAMPLE_COURSES.length,
      registrations: SAMPLE_REGISTRATIONS.length
    }
  };
};

if (require.main === module) {
  (async () => {
    try {
      await connectDB();
      const result = await seedDatabase({ forceReset: true });
      console.log('Seed complete:', result.counts);
      process.exit(0);
    } catch (error) {
      console.error('Error seeding database:', error.message);
      process.exit(1);
    }
  })();
}

module.exports = { seedDatabase };
