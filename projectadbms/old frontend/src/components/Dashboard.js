import React, { useState, useEffect } from 'react';
import { studentsAPI, instructorsAPI, coursesAPI, registrationsAPI } from '../services/api';

const StatCard = ({ label, value, sub, icon, iconClass }) => (
  <div className="stat-card">
    <div className={`stat-card-icon ${iconClass}`}>{icon}</div>
    <div className="stat-card-label">{label}</div>
    <div className="stat-card-value">{value}</div>
    <div className="stat-card-sub">{sub}</div>
  </div>
);

export default function Dashboard() {
  const [counts, setCounts] = useState({ students: 0, instructors: 0, courses: 0, registrations: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');

  useEffect(() => {
    (async () => {
      try {
        const [s, i, c, r] = await Promise.all([
          studentsAPI.getAll(),
          instructorsAPI.getAll(),
          coursesAPI.getAll(),
          registrationsAPI.getAll(),
        ]);
        setCounts({
          students:      s.data.count,
          instructors:   i.data.count,
          courses:       c.data.count,
          registrations: r.data.count,
        });
      } catch {
        setError('Could not load statistics. Ensure the backend and MongoDB are running.');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
    return (
      <div className="page-loading">
        <div className="spinner" />
        Loading dashboard…
      </div>
    );
  }

  return (
    <>
      {error && (
        <div className="alert alert-error">
          <svg viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm-.75-5.25a.75.75 0 001.5 0v-4.5a.75.75 0 00-1.5 0v4.5zm.75 2.25a.75.75 0 100-1.5.75.75 0 000 1.5z" clipRule="evenodd"/>
          </svg>
          {error}
        </div>
      )}

      <div className="stats-grid">
        <StatCard
          label="Students"
          value={counts.students}
          sub="Enrolled across departments"
          iconClass="icon-blue"
          icon={<svg viewBox="0 0 20 20" fill="currentColor"><path d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"/></svg>}
        />
        <StatCard
          label="Instructors"
          value={counts.instructors}
          sub="Teaching faculty members"
          iconClass="icon-green"
          icon={<svg viewBox="0 0 20 20" fill="currentColor"><path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v1h8v-1zM6 8a2 2 0 11-4 0 2 2 0 014 0zM16 18v-1a5.972 5.972 0 00-.75-2.906A3.005 3.005 0 0119 15v1h-3zM4.75 14.094A5.973 5.973 0 004 17v1H1v-1a3 3 0 013.75-2.906z"/></svg>}
        />
        <StatCard
          label="Courses"
          value={counts.courses}
          sub="Available in catalogue"
          iconClass="icon-amber"
          icon={<svg viewBox="0 0 20 20" fill="currentColor"><path d="M9 4.804A7.968 7.968 0 005.5 4c-1.255 0-2.443.29-3.5.804v10A7.969 7.969 0 015.5 14c1.669 0 3.218.51 4.5 1.385A7.962 7.962 0 0114.5 14c1.255 0 2.443.29 3.5.804v-10A7.968 7.968 0 0014.5 4c-1.255 0-2.443.29-3.5.804V12a1 1 0 11-2 0V4.804z"/></svg>}
        />
        <StatCard
          label="Registrations"
          value={counts.registrations}
          sub="Total course enrolments"
          iconClass="icon-purple"
          icon={<svg viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd"/></svg>}
        />
      </div>

      <div className="card">
        <div className="card-head">
          <div>
            <h2>About this System</h2>
            <p>University Course Registration — Group 1, ADBMS Project</p>
          </div>
        </div>
        <div className="card-body">
          <p style={{ color: 'var(--text-secondary)', lineHeight: 1.75, marginBottom: 16 }}>
            A full-stack university registration system built on the MERN stack with MongoDB as the
            primary database. The system demonstrates advanced database concepts including compound
            unique indexes, $lookup aggregation pipelines, schema validation, and referential integrity.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
            {[
              'Full CRUD for all 4 collections',
              'Compound unique index on registrations',
              'Aggregation pipeline — students per course',
              'Aggregation pipeline — $lookup student courses',
              '$jsonSchema validation on all collections',
              'Multi-department support across faculties',
              'Referential integrity on delete',
              'Real-time DB connection status',
            ].map((f) => (
              <div key={f} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13.5, color: 'var(--text-secondary)' }}>
                <svg width="14" height="14" viewBox="0 0 20 20" fill="var(--success)">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/>
                </svg>
                {f}
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
