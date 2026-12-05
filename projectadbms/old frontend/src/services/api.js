import axios from 'axios';

const BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const http = axios.create({
  baseURL: BASE,
  headers: { 'Content-Type': 'application/json' },
});

export const studentsAPI = {
  getAll:          ()         => http.get('/students'),
  getById:         (id)       => http.get(`/students/${id}`),
  create:          (data)     => http.post('/students', data),
  update:          (id, data) => http.put(`/students/${id}`, data),
  delete:          (id)       => http.delete(`/students/${id}`),
  getByDepartment: (dept)     => http.get(`/students/department/${encodeURIComponent(dept)}`),
};

export const instructorsAPI = {
  getAll:          ()         => http.get('/instructors'),
  getById:         (id)       => http.get(`/instructors/${id}`),
  create:          (data)     => http.post('/instructors', data),
  update:          (id, data) => http.put(`/instructors/${id}`, data),
  delete:          (id)       => http.delete(`/instructors/${id}`),
};

export const coursesAPI = {
  getAll:          ()         => http.get('/courses'),
  getById:         (id)       => http.get(`/courses/${id}`),
  create:          (data)     => http.post('/courses', data),
  update:          (id, data) => http.put(`/courses/${id}`, data),
  delete:          (id)       => http.delete(`/courses/${id}`),
  getByInstructor: (id)       => http.get(`/courses/instructor/${id}`),
};

export const registrationsAPI = {
  getAll:          ()         => http.get('/registrations'),
  getById:         (id)       => http.get(`/registrations/${id}`),
  create:          (data)     => http.post('/registrations', data),
  update:          (id, data) => http.put(`/registrations/${id}`, data),
  delete:          (id)       => http.delete(`/registrations/${id}`),
  getByStudent:    (id)       => http.get(`/registrations/student/${id}`),
  getByCourse:     (id)       => http.get(`/registrations/course/${id}`),
};

export const aggregationsAPI = {
  getStudentsPerCourse: ()         => http.get('/aggregations/students-per-course'),
  getCoursesByStudent:  (stuId)    => http.get(`/aggregations/student-courses/${stuId}`),
  getDepartmentStats:   ()         => http.get('/aggregations/department-stats'),
};

export const healthAPI = {
  check: () => http.get('/health'),
};

export default http;
