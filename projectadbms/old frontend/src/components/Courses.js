import React, { useState, useEffect } from 'react';
import { coursesAPI, instructorsAPI } from '../services/api';
import { Modal, Alert, useAlert } from './ui';

const DEPARTMENTS = [
  'Computer Science',
  'Software Engineering',
  'Data Science',
  'Electrical Engineering',
  'Mathematics',
  'Business Administration',
];

const EMPTY_FORM = {
  course_id: '', course_title: '', credit_hours: '3', department: 'Computer Science', instructor_id: '',
};

export default function Courses() {
  const [courses,     setCourses]     = useState([]);
  const [instructors, setInstructors] = useState([]);
  const [loading,  setLoading]   = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing,   setEditing]   = useState(null);
  const [form,      setForm]      = useState(EMPTY_FORM);
  const [saving,    setSaving]    = useState(false);
  const { msg, show, clear } = useAlert();

  const load = async () => {
    try {
      const [cRes, iRes] = await Promise.all([coursesAPI.getAll(), instructorsAPI.getAll()]);
      setCourses(cRes.data.data     || []);
      setInstructors(iRes.data.data || []);
    } catch {
      show('error', 'Failed to load courses.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []); // eslint-disable-line

  const openAdd  = () => { setEditing(null); setForm(EMPTY_FORM); setShowModal(true); };
  const openEdit = (c) => {
    setEditing(c);
    setForm({ course_id: c.course_id, course_title: c.course_title, credit_hours: String(c.credit_hours), department: c.department, instructor_id: c.instructor_id });
    setShowModal(true);
  };
  const closeModal = () => { setShowModal(false); setEditing(null); };

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = { ...form, credit_hours: Number(form.credit_hours) };
    try {
      if (editing) {
        await coursesAPI.update(editing.course_id, payload);
        show('success', `${form.course_title} updated.`);
      } else {
        await coursesAPI.create(payload);
        show('success', `${form.course_title} added.`);
      }
      await load();
      closeModal();
    } catch (err) {
      show('error', err.response?.data?.message || 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (c) => {
    if (!window.confirm(`Delete "${c.course_title}"? All registrations for this course will be removed.`)) return;
    try {
      await coursesAPI.delete(c.course_id);
      show('success', `${c.course_title} deleted.`);
      await load();
    } catch (err) {
      show('error', err.response?.data?.message || 'Delete failed.');
    }
  };

  if (loading) {
    return <div className="page-loading"><div className="spinner" />Loading courses…</div>;
  }

  return (
    <>
      <Alert type={msg.type} message={msg.text} onClose={clear} />

      <div className="card">
        <div className="card-head">
          <div>
            <h2>Course Catalogue <span style={{ fontWeight: 400, color: 'var(--text-muted)', fontSize: 13 }}>({courses.length})</span></h2>
            <p>All available university courses</p>
          </div>
          <button className="btn btn-primary" onClick={openAdd}>
            <svg viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd"/></svg>
            Add Course
          </button>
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
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {courses.length === 0 ? (
                <tr className="empty-row"><td colSpan="6">No courses found.</td></tr>
              ) : courses.map((c) => (
                <tr key={c.course_id}>
                  <td><code style={{ fontSize: 12, background: 'var(--border-light)', padding: '2px 6px', borderRadius: 4 }}>{c.course_id}</code></td>
                  <td><strong>{c.course_title}</strong></td>
                  <td className="td-muted">{c.department}</td>
                  <td>{c.instructor_name || <span className="td-muted">{c.instructor_id}</span>}</td>
                  <td style={{ textAlign: 'center' }}>
                    <span className="badge" style={{ background: 'var(--primary-light)', color: 'var(--primary)' }}>
                      {c.credit_hours} cr
                    </span>
                  </td>
                  <td>
                    <div className="btn-group">
                      <button className="btn btn-secondary btn-sm" onClick={() => openEdit(c)}>Edit</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(c)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <Modal
          title={editing ? 'Edit Course' : 'Add New Course'}
          onClose={closeModal}
          onSubmit={handleSubmit}
          loading={saving}
        >
          <div className="form-row">
            <div className="form-group">
              <label>Course ID</label>
              <input name="course_id" className="form-control" value={form.course_id}
                onChange={handleChange} placeholder="CS101" required disabled={!!editing} />
            </div>
            <div className="form-group">
              <label>Credit Hours</label>
              <input name="credit_hours" type="number" className="form-control" value={form.credit_hours}
                onChange={handleChange} min="1" max="6" required />
            </div>
          </div>
          <div className="form-group">
            <label>Course Title</label>
            <input name="course_title" className="form-control" value={form.course_title}
              onChange={handleChange} placeholder="e.g. Database Management Systems" required />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Department</label>
              <select name="department" className="form-control" value={form.department} onChange={handleChange} required>
                {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Instructor</label>
              <select name="instructor_id" className="form-control" value={form.instructor_id} onChange={handleChange} required>
                <option value="">Select instructor</option>
                {instructors.map((i) => (
                  <option key={i.instructor_id} value={i.instructor_id}>
                    {i.name} ({i.instructor_id})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
