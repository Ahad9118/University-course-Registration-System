import React, { useState, useEffect } from 'react';
import { aggregationsAPI, studentsAPI } from '../services/api';
import { Alert, StatusBadge, useAlert } from './ui';

export default function Aggregations() {
  const [studentsPerCourse, setStudentsPerCourse] = useState([]);
  const [deptStats,         setDeptStats]         = useState([]);
  const [students,          setStudents]          = useState([]);
  const [selectedStudent,   setSelectedStudent]   = useState('');
  const [studentData,       setStudentData]       = useState(null);
  const [loadingMain,       setLoadingMain]       = useState(true);
  const [loadingLookup,     setLoadingLookup]     = useState(false);
  const { msg, show, clear } = useAlert();

  useEffect(() => {
    (async () => {
      try {
        const [spc, dept, stuList] = await Promise.all([
          aggregationsAPI.getStudentsPerCourse(),
          aggregationsAPI.getDepartmentStats(),
          studentsAPI.getAll(),
        ]);
        setStudentsPerCourse(spc.data.data   || []);
        setDeptStats(dept.data.data          || []);
        setStudents(stuList.data.data        || []);
      } catch {
        show('error', 'Could not load aggregation data. Ensure the backend is running.');
      } finally {
        setLoadingMain(false);
      }
    })();
  }, []); // eslint-disable-line

  const handleStudentSelect = async (e) => {
    const id = e.target.value;
    setSelectedStudent(id);
    setStudentData(null);
    if (!id) return;

    setLoadingLookup(true);
    try {
      const res = await aggregationsAPI.getCoursesByStudent(id);
      setStudentData(res.data.data);
    } catch (err) {
      show('error', err.response?.data?.message || 'Could not load student courses.');
    } finally {
      setLoadingLookup(false);
    }
  };

  if (loadingMain) {
    return <div className="page-loading"><div className="spinner" />Running aggregation pipelines…</div>;
  }

  return (
    <>
      <Alert type={msg.type} message={msg.text} onClose={clear} />

      {/* ── AGGREGATION 1 ──────────────────────────────────────────── */}
      <div className="card">
        <div className="card-head">
          <div>
            <h2>Students Enrolled Per Course</h2>
            <p>Aggregation 1 — required pipeline</p>
          </div>
          <span className="badge" style={{ background: 'var(--primary-light)', color: 'var(--primary)', fontSize: 11 }}>
            $group + $lookup + $sort
          </span>
        </div>

        <div className="pipeline-note" style={{ margin: '0 0 0 0', borderRadius: 0, borderLeft: 'none', borderRight: 'none', borderTop: 'none' }}>
          Pipeline: <code>$match</code> (Active) → <code>$group</code> by course_id → <code>$lookup</code> courses → <code>$lookup</code> instructors → <code>$sort</code> desc
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Course ID</th>
                <th>Title</th>
                <th>Department</th>
                <th>Instructor</th>
                <th style={{ textAlign: 'center' }}>Credits</th>
                <th style={{ textAlign: 'center' }}>Students</th>
              </tr>
            </thead>
            <tbody>
              {studentsPerCourse.length === 0 ? (
                <tr className="empty-row"><td colSpan="6">No active enrolments found.</td></tr>
              ) : studentsPerCourse.map((c) => (
                <tr key={c.course_id}>
                  <td><code style={{ fontSize: 12, background: 'var(--border-light)', padding: '2px 6px', borderRadius: 4 }}>{c.course_id}</code></td>
                  <td><strong>{c.course_title}</strong></td>
                  <td className="td-muted">{c.department}</td>
                  <td>{c.instructor_name}</td>
                  <td style={{ textAlign: 'center' }}>
                    <span className="badge" style={{ background: 'var(--border-light)', color: 'var(--text-secondary)' }}>{c.credit_hours}</span>
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <span className="badge" style={{ background: 'var(--success-light)', color: 'var(--success)', fontSize: 13, padding: '4px 12px' }}>
                      {c.totalStudents}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── AGGREGATION 2 ──────────────────────────────────────────── */}
      <div className="card">
        <div className="card-head">
          <div>
            <h2>Courses by Student</h2>
            <p>Aggregation 2 — required pipeline using $lookup</p>
          </div>
          <span className="badge" style={{ background: 'var(--primary-light)', color: 'var(--primary)', fontSize: 11 }}>
            $match + $lookup + $unwind + $group
          </span>
        </div>

        <div className="pipeline-note" style={{ borderRadius: 0, borderLeft: 'none', borderRight: 'none', borderTop: 'none' }}>
          Pipeline: <code>$match</code> student → <code>$lookup</code> registrations → <code>$lookup</code> courses → <code>$lookup</code> instructors → <code>$group</code>
        </div>

        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-light)' }}>
          <div className="form-group" style={{ maxWidth: 400 }}>
            <label>Select a Student</label>
            <select className="form-control" value={selectedStudent} onChange={handleStudentSelect}>
              <option value="">Choose a student to view their courses…</option>
              {students.map((s) => (
                <option key={s.student_id} value={s.student_id}>
                  {s.name} — {s.student_id} (Sem {s.semester})
                </option>
              ))}
            </select>
          </div>
        </div>

        {loadingLookup && (
          <div className="page-loading" style={{ minHeight: 100 }}>
            <div className="spinner" />Running $lookup pipeline…
          </div>
        )}

        {!loadingLookup && studentData && (
          <>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-light)' }}>
              <div className="student-info-grid">
                {[
                  { label: 'Student ID',   value: studentData.student_id },
                  { label: 'Name',         value: studentData.name },
                  { label: 'Email',        value: studentData.email },
                  { label: 'Department',   value: studentData.department },
                  { label: 'Semester',     value: `Semester ${studentData.semester}` },
                  { label: 'Courses',      value: studentData.totalCourses },
                  { label: 'Total Credits',value: studentData.totalCreditHours },
                ].map(({ label, value }) => (
                  <div className="student-info-item" key={label}>
                    <span className="student-info-label">{label}</span>
                    <span className="student-info-value">{value}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Course ID</th>
                    <th>Course Title</th>
                    <th style={{ textAlign: 'center' }}>Credits</th>
                    <th>Department</th>
                    <th>Instructor</th>
                    <th>Reg Date</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {studentData.courses.length === 0 ? (
                    <tr className="empty-row"><td colSpan="7">This student has no registrations.</td></tr>
                  ) : studentData.courses.map((c, i) => (
                    <tr key={i}>
                      <td><code style={{ fontSize: 12, background: 'var(--border-light)', padding: '2px 6px', borderRadius: 4 }}>{c.course_id}</code></td>
                      <td><strong>{c.course_title}</strong></td>
                      <td style={{ textAlign: 'center' }}>{c.credit_hours}</td>
                      <td className="td-muted">{c.department}</td>
                      <td>{c.instructor_name}</td>
                      <td className="td-muted">
                        {c.registration_date
                          ? new Date(c.registration_date).toLocaleDateString('en-PK', { year: 'numeric', month: 'short', day: '2-digit' })
                          : '—'}
                      </td>
                      <td><StatusBadge status={c.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {!loadingLookup && !studentData && selectedStudent && (
          <div className="page-loading" style={{ minHeight: 100, fontSize: 13 }}>No data returned for this student.</div>
        )}
      </div>

      {/* ── Department Stats ──────────────────────────────────────── */}
      <div className="card">
        <div className="card-head">
          <div>
            <h2>Department Enrolment Statistics</h2>
            <p>Additional aggregation — $group by department</p>
          </div>
          <span className="badge" style={{ background: 'var(--primary-light)', color: 'var(--primary)', fontSize: 11 }}>
            $lookup + $group + $project
          </span>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Department</th>
                <th style={{ textAlign: 'center' }}>Active Enrolments</th>
                <th style={{ textAlign: 'center' }}>Unique Students</th>
                <th style={{ textAlign: 'center' }}>Courses Offered</th>
              </tr>
            </thead>
            <tbody>
              {deptStats.length === 0 ? (
                <tr className="empty-row"><td colSpan="4">No data available.</td></tr>
              ) : deptStats.map((d) => (
                <tr key={d.department}>
                  <td><strong>{d.department}</strong></td>
                  <td style={{ textAlign: 'center' }}>
                    <span className="badge badge-active">{d.totalEnrollments}</span>
                  </td>
                  <td style={{ textAlign: 'center' }}>{d.uniqueStudents}</td>
                  <td style={{ textAlign: 'center' }}>{d.totalCourses}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
