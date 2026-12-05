import React, { useState, useEffect } from 'react';
import { instructorsAPI } from '../services/api';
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
  instructor_id: '', name: '', department: 'Computer Science', email: '',
};

export default function Instructors() {
  const [instructors, setInstructors] = useState([]);
  const [loading,  setLoading]   = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing,   setEditing]   = useState(null);
  const [form,      setForm]      = useState(EMPTY_FORM);
  const [saving,    setSaving]    = useState(false);
  const { msg, show, clear } = useAlert();

  const load = async () => {
    try {
      const res = await instructorsAPI.getAll();
      setInstructors(res.data.data || []);
    } catch {
      show('error', 'Failed to load instructors.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []); // eslint-disable-line

  const openAdd  = () => { setEditing(null); setForm(EMPTY_FORM); setShowModal(true); };
  const openEdit = (ins) => {
    setEditing(ins);
    setForm({ instructor_id: ins.instructor_id, name: ins.name, department: ins.department, email: ins.email });
    setShowModal(true);
  };
  const closeModal = () => { setShowModal(false); setEditing(null); };

  const handleChange  = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await instructorsAPI.update(editing.instructor_id, form);
        show('success', `${form.name} updated.`);
      } else {
        await instructorsAPI.create(form);
        show('success', `${form.name} added.`);
      }
      await load();
      closeModal();
    } catch (err) {
      show('error', err.response?.data?.message || 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (ins) => {
    if (!window.confirm(`Delete ${ins.name}?`)) return;
    try {
      await instructorsAPI.delete(ins.instructor_id);
      show('success', `${ins.name} deleted.`);
      await load();
    } catch (err) {
      show('error', err.response?.data?.message || 'Delete failed.');
    }
  };

  if (loading) {
    return <div className="page-loading"><div className="spinner" />Loading instructors…</div>;
  }

  return (
    <>
      <Alert type={msg.type} message={msg.text} onClose={clear} />

      <div className="card">
        <div className="card-head">
          <div>
            <h2>All Instructors <span style={{ fontWeight: 400, color: 'var(--text-muted)', fontSize: 13 }}>({instructors.length})</span></h2>
            <p>University faculty members</p>
          </div>
          <button className="btn btn-primary" onClick={openAdd}>
            <svg viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd"/></svg>
            Add Instructor
          </button>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Instructor ID</th>
                <th>Name</th>
                <th>Department</th>
                <th>Email</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {instructors.length === 0 ? (
                <tr className="empty-row"><td colSpan="5">No instructor records found.</td></tr>
              ) : instructors.map((ins) => (
                <tr key={ins.instructor_id}>
                  <td><code style={{ fontSize: 12, background: 'var(--border-light)', padding: '2px 6px', borderRadius: 4 }}>{ins.instructor_id}</code></td>
                  <td><strong>{ins.name}</strong></td>
                  <td>{ins.department}</td>
                  <td className="td-muted">{ins.email}</td>
                  <td>
                    <div className="btn-group">
                      <button className="btn btn-secondary btn-sm" onClick={() => openEdit(ins)}>Edit</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(ins)}>Delete</button>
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
          title={editing ? 'Edit Instructor' : 'Add New Instructor'}
          onClose={closeModal}
          onSubmit={handleSubmit}
          loading={saving}
        >
          <div className="form-row">
            <div className="form-group">
              <label>Instructor ID</label>
              <input name="instructor_id" className="form-control" value={form.instructor_id}
                onChange={handleChange} placeholder="INS00001" required disabled={!!editing} />
            </div>
            <div className="form-group">
              <label>Department</label>
              <select name="department" className="form-control" value={form.department} onChange={handleChange} required>
                {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
          </div>
          <div className="form-group">
            <label>Full Name</label>
            <input name="name" className="form-control" value={form.name}
              onChange={handleChange} placeholder="e.g. Dr. Taheer Khan" required />
          </div>
          <div className="form-group">
            <label>Email Address</label>
            <input name="email" type="email" className="form-control" value={form.email}
              onChange={handleChange} placeholder="e.g. taheer@university.edu.pk" required />
          </div>
        </Modal>
      )}
    </>
  );
}
