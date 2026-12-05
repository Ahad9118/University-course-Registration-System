import React, { useState, useEffect } from 'react';
import { registrationsAPI, studentsAPI, coursesAPI } from '../services/api';
import { Modal, Alert, StatusBadge, useAlert } from './ui';

const STATUSES = ['Active', 'Completed', 'Dropped', 'Pending'];

const EMPTY_FORM = {
  registration_id: '', student_id: '', course_id: '',
  registration_date: new Date().toISOString().split('T')[0],
  status: 'Active',
};

export default function Registrations() {
  const [registrations, setRegistrations] = useState([]);
  const [students,      setStudents]      = useState([]);
  const [courses,       setCourses]       = useState([]);
  const [loading,       setLoading]       = useState(true);
  const [showModal,     setShowModal]     = useState(false);
  const [editing,       setEditing]       = useState(null);
  const [form,          setForm]          = useState(EMPTY_FORM);
  const [saving,        setSaving]        = useState(false);
  const { msg, show, clear } = useAlert();

  const load = async () => {
    try {
      const [rRes, sRes, cRes] = await Promise.all([
        registrationsAPI.getAll(),
        studentsAPI.getAll(),
        coursesAPI.getAll(),
      ]);
      setRegistrations(rRes.data.data || []);
      setStudents(sRes.data.data     || []);
      setCourses(cRes.data.data      || []);
    } catch {
      show('error', 'Failed to load registrations.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []); // eslint-disable-line

  const openAdd  = () => {
    setEditing(null);
    setForm({ ...EMPTY_FORM, registration_date: new Date().toISOString().split('T')[0] });
    setShowModal(true);
  };

  const openEdit = (r) => {
    setEditing(r);
    setForm({
      registration_id:   r.registration_id,
      student_id:        r.student_id,
      course_id:         r.course_id,
      registration_date: new Date(r.registration_date).toISOString().split('T')[0],
      status:            r.status,
    });
    setShowModal(true);
  };

  const closeModal = () => { setShowModal(false); setEditing(null); };
  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await registrationsAPI.update(editing.registration_id, { status: form.status });
        show('success', 'Registration status updated.');
      } else {
        await registrationsAPI.create(form);
        show('success', 'Registration created.');
      }
      await load();
      closeModal();
    } catch (err) {
      show('error', err.response?.data?.message || 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (r) => {
    if (!window.confirm(`Remove registration ${r.registration_id}?`)) return;
    try {
      await registrationsAPI.delete(r.registration_id);
      show('success', 'Registration removed.');
      await load();
    } catch (err) {
      show('error', err.response?.data?.message || 'Delete failed.');
    }
  };

  if (loading) {
    return <div className="page-loading"><div className="spinner" />Loading registrations…</div>;
  }

  const activeCnt    = registrations.filter((r) => r.status === 'Active').length;
  const completedCnt = registrations.filter((r) => r.status === 'Completed').length;

  return (
    <>
      <Alert type={msg.type} message={msg.text} onClose={clear} />

      {/* Quick summary row */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap' }}>
        {[
          { label: 'Total', value: registrations.length, cls: '' },
          { label: 'Active', value: activeCnt, cls: 'badge-active' },
          { label: 'Completed', value: completedCnt, cls: 'badge-completed' },
        ].map(({ label, value, cls }) => (
          <div key={label} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8, padding: '10px 18px', display: 'flex', gap: 10, alignItems: 'center' }}>
            <span style={{ fontSize: 22, fontWeight: 700, color: 'var(--text)' }}>{value}</span>
            <span className={`badge ${cls}`}>{label}</span>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="card-head">
          <div>
            <h2>All Registrations <span style={{ fontWeight: 400, color: 'var(--text-muted)', fontSize: 13 }}>({registrations.length})</span></h2>
            <p>Student course enrolments — compound unique index active</p>
          </div>
          <button className="btn btn-primary" onClick={openAdd}>
            <svg viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd"/></svg>
            New Registration
          </button>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Reg ID</th>
                <th>Student</th>
                <th>Course</th>
                <th>Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {registrations.length === 0 ? (
                <tr className="empty-row"><td colSpan="6">No registrations found.</td></tr>
              ) : registrations.map((r) => (
                <tr key={r.registration_id}>
                  <td><code style={{ fontSize: 12, background: 'var(--border-light)', padding: '2px 6px', borderRadius: 4 }}>{r.registration_id}</code></td>
                  <td>
                    <div style={{ fontWeight: 500 }}>{r.student_name || r.student_id}</div>
                    <div className="td-muted" style={{ fontSize: 12 }}>{r.student_id}</div>
                  </td>
                  <td>
                    <div style={{ fontWeight: 500 }}>{r.course_title || r.course_id}</div>
                    <div className="td-muted" style={{ fontSize: 12 }}>{r.course_id}</div>
                  </td>
                  <td className="td-muted">{new Date(r.registration_date).toLocaleDateString('en-PK', { year: 'numeric', month: 'short', day: '2-digit' })}</td>
                  <td><StatusBadge status={r.status} /></td>
                  <td>
                    <div className="btn-group">
                      <button className="btn btn-secondary btn-sm" onClick={() => openEdit(r)}>Edit Status</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(r)}>Remove</button>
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
          title={editing ? 'Update Registration Status' : 'New Registration'}
          onClose={closeModal}
          onSubmit={handleSubmit}
          loading={saving}
        >
          {!editing && (
            <>
              <div className="form-group">
                <label>Registration ID <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(leave blank to auto-generate)</span></label>
                <input name="registration_id" className="form-control" value={form.registration_id}
                  onChange={handleChange} placeholder="REG00001 or leave blank" />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Student</label>
                  <select name="student_id" className="form-control" value={form.student_id} onChange={handleChange} required>
                    <option value="">Select student</option>
                    {students.map((s) => (
                      <option key={s.student_id} value={s.student_id}>{s.name} ({s.student_id})</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Course</label>
                  <select name="course_id" className="form-control" value={form.course_id} onChange={handleChange} required>
                    <option value="">Select course</option>
                    {courses.map((c) => (
                      <option key={c.course_id} value={c.course_id}>{c.course_title} ({c.course_id})</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Registration Date</label>
                  <input name="registration_date" type="date" className="form-control"
                    value={form.registration_date} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label>Status</label>
                  <select name="status" className="form-control" value={form.status} onChange={handleChange} required>
                    {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>
            </>
          )}

          {editing && (
            <>
              <div style={{ background: 'var(--border-light)', borderRadius: 8, padding: '12px 14px', fontSize: 13.5 }}>
                <p><strong>Student:</strong> {editing.student_name || editing.student_id}</p>
                <p style={{ marginTop: 4 }}><strong>Course:</strong> {editing.course_title || editing.course_id}</p>
              </div>
              <div className="form-group">
                <label>Status</label>
                <select name="status" className="form-control" value={form.status} onChange={handleChange} required>
                  {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </>
          )}
        </Modal>
      )}
    </>
  );
}
