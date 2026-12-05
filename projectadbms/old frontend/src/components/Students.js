import React, { useState, useEffect } from 'react';
import { studentsAPI } from '../services/api';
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
  student_id: '', name: '', email: '', department: 'Computer Science', semester: '',
};

export default function Students() {
  const [students, setStudents] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing,   setEditing]   = useState(null);
  const [form,      setForm]      = useState(EMPTY_FORM);
  const [saving,    setSaving]    = useState(false);
  const { msg, show, clear } = useAlert();

  const load = async () => {
    try {
      const res = await studentsAPI.getAll();
      setStudents(res.data.data || []);
    } catch {
      show('error', 'Failed to load students.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []); // eslint-disable-line

  const openAdd = () => { setEditing(null); setForm(EMPTY_FORM); setShowModal(true); };
  const openEdit = (s) => {
    setEditing(s);
    setForm({ student_id: s.student_id, name: s.name, email: s.email, department: s.department, semester: String(s.semester) });
    setShowModal(true);
  };
  const closeModal = () => { setShowModal(false); setEditing(null); };

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await studentsAPI.update(editing.student_id, form);
        show('success', `Student ${form.name} updated.`);
      } else {
        await studentsAPI.create(form);
        show('success', `Student ${form.name} added.`);
      }
      await load();
      closeModal();
    } catch (err) {
      show('error', err.response?.data?.message || 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (s) => {
    if (!window.confirm(`Delete ${s.name}? Their registrations will also be removed.`)) return;
    try {
      await studentsAPI.delete(s.student_id);
      show('success', `${s.name} deleted.`);
      await load();
    } catch (err) {
      show('error', err.response?.data?.message || 'Delete failed.');
    }
  };

  if (loading) {
    return <div className="page-loading"><div className="spinner" />Loading students…</div>;
  }

  return (
    <>
      <Alert type={msg.type} message={msg.text} onClose={clear} />

      <div className="card">
        <div className="card-head">
          <div>
            <h2>All Students <span style={{ fontWeight: 400, color: 'var(--text-muted)', fontSize: 13 }}>({students.length})</span></h2>
            <p>University-wide student records</p>
          </div>
          <button className="btn btn-primary" onClick={openAdd}>
            <svg viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd"/></svg>
            Add Student
          </button>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Student ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Department</th>
                <th>Semester</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.length === 0 ? (
                <tr className="empty-row"><td colSpan="6">No student records found.</td></tr>
              ) : students.map((s) => (
                <tr key={s.student_id}>
                  <td><code style={{ fontSize: 12, background: 'var(--border-light)', padding: '2px 6px', borderRadius: 4 }}>{s.student_id}</code></td>
                  <td><strong>{s.name}</strong></td>
                  <td className="td-muted">{s.email}</td>
                  <td>{s.department}</td>
                  <td>Semester {s.semester}</td>
                  <td>
                    <div className="btn-group">
                      <button className="btn btn-secondary btn-sm" onClick={() => openEdit(s)}>Edit</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(s)}>Delete</button>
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
          title={editing ? 'Edit Student' : 'Add New Student'}
          onClose={closeModal}
          onSubmit={handleSubmit}
          loading={saving}
        >
          <div className="form-row">
            <div className="form-group">
              <label>Student ID</label>
              <input name="student_id" className="form-control" value={form.student_id}
                onChange={handleChange} placeholder="STU00001" required disabled={!!editing} />
            </div>
            <div className="form-group">
              <label>Semester</label>
              <input name="semester" type="number" className="form-control" value={form.semester}
                onChange={handleChange} min="1" max="8" placeholder="1–8" required />
            </div>
          </div>
          <div className="form-group">
            <label>Full Name</label>
            <input name="name" className="form-control" value={form.name}
              onChange={handleChange} placeholder="e.g. Zainab Naeem" required />
          </div>
          <div className="form-group">
            <label>Email Address</label>
            <input name="email" type="email" className="form-control" value={form.email}
              onChange={handleChange} placeholder="e.g. zainab@student.edu.pk" required />
          </div>
          <div className="form-group">
            <label>Department</label>
            <select name="department" className="form-control" value={form.department} onChange={handleChange} required>
              {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
        </Modal>
      )}
    </>
  );
}
