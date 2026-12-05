import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, NavLink, useLocation } from 'react-router-dom';
import './index.css';
import Dashboard from './components/Dashboard';
import Students from './components/Students';
import Instructors from './components/Instructors';
import Courses from './components/Courses';
import Registrations from './components/Registrations';
import Aggregations from './components/Aggregations';

/* ── SVG Icons ─────────────────────────────────────────────────────── */
const Icon = {
  dashboard: (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6">
      <rect x="2" y="2" width="7" height="7" rx="1.5"/>
      <rect x="11" y="2" width="7" height="7" rx="1.5"/>
      <rect x="2" y="11" width="7" height="7" rx="1.5"/>
      <rect x="11" y="11" width="7" height="7" rx="1.5"/>
    </svg>
  ),
  students: (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="8" cy="6" r="3"/>
      <path d="M2 17c0-3.3 2.7-6 6-6"/>
      <circle cx="15" cy="11" r="2"/>
      <path d="M12 17c0-1.7 1.3-3 3-3s3 1.3 3 3"/>
    </svg>
  ),
  instructors: (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="10" cy="6" r="3"/>
      <path d="M4 17c0-3.3 2.7-6 6-6s6 2.7 6 6"/>
      <path d="M13 2l2 2-2 2"/>
    </svg>
  ),
  courses: (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M4 4h12a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z"/>
      <path d="M7 8h6M7 12h4"/>
    </svg>
  ),
  registrations: (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M6 2v2M14 2v2M3 8h14M4 4h12a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z"/>
      <path d="M7 12l2 2 4-4"/>
    </svg>
  ),
  analytics: (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M3 17l4-5 4 2 3-4 3 1"/>
      <path d="M3 3v14h14"/>
    </svg>
  ),
};

/* ── Page titles & descriptions ────────────────────────────────────── */
const PAGE_META = {
  '/':              { title: 'Dashboard',      sub: 'System overview and quick statistics' },
  '/students':      { title: 'Students',       sub: 'View and manage student records' },
  '/instructors':   { title: 'Instructors',    sub: 'View and manage faculty records' },
  '/courses':       { title: 'Courses',        sub: 'View and manage the course catalogue' },
  '/registrations': { title: 'Registrations', sub: 'Manage student course enrolments' },
  '/aggregations':  { title: 'Reports',        sub: 'MongoDB aggregation pipeline analytics' },
};

/* ── Layout ─────────────────────────────────────────────────────────── */
function AppLayout() {
  const location = useLocation();
  const [dbConnected, setDbConnected] = useState(null);
  const meta = PAGE_META[location.pathname] || PAGE_META['/'];

  useEffect(() => {
    fetch('http://localhost:5000/api/health')
      .then((r) => r.json())
      .then((d) => setDbConnected(d.success))
      .catch(() => setDbConnected(false));
  }, [location]);

  const navItem = (to, icon, label) => (
    <li>
      <NavLink
        to={to}
        end={to === '/'}
        className={({ isActive }) =>
          'sidebar-nav-link' + (isActive ? ' active' : '')
        }
      >
        {icon}
        {label}
      </NavLink>
    </li>
  );

  return (
    <div className="app-container">
      {/* ── Sidebar ──────────────────────────────────────────────── */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <div className="sidebar-logo-mark">URS</div>
            <div className="sidebar-logo-text">
              <span className="sidebar-logo-title">UniRegistrar</span>
              <span className="sidebar-logo-sub">Group 1 &middot; ADBMS</span>
            </div>
          </div>
        </div>

        <nav className="sidebar-nav-section">
          <div className="sidebar-section-label">Overview</div>
          <ul className="sidebar-nav">
            {navItem('/', Icon.dashboard, 'Dashboard')}
          </ul>
        </nav>

        <div className="sidebar-divider" />

        <nav className="sidebar-nav-section">
          <div className="sidebar-section-label">Management</div>
          <ul className="sidebar-nav">
            {navItem('/students',      Icon.students,      'Students')}
            {navItem('/instructors',   Icon.instructors,   'Instructors')}
            {navItem('/courses',       Icon.courses,       'Courses')}
            {navItem('/registrations', Icon.registrations, 'Registrations')}
          </ul>
        </nav>

        <div className="sidebar-divider" />

        <nav className="sidebar-nav-section">
          <div className="sidebar-section-label">Analytics</div>
          <ul className="sidebar-nav">
            {navItem('/aggregations', Icon.analytics, 'Reports')}
          </ul>
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-db-status">
            <div className={`db-dot${dbConnected === false ? ' disconnected' : ''}`} />
            <span>
              {dbConnected === null
                ? 'Checking database…'
                : dbConnected
                ? 'MongoDB connected'
                : 'Database offline'}
            </span>
          </div>
        </div>
      </aside>

      {/* ── Content ──────────────────────────────────────────────── */}
      <main className="main-content">
        <header className="page-header">
          <div className="page-header-left">
            <h1>{meta.title}</h1>
            <p>{meta.sub}</p>
          </div>
        </header>

        <div className="page-body">
          <Routes>
            <Route path="/"              element={<Dashboard />} />
            <Route path="/students"      element={<Students />} />
            <Route path="/instructors"   element={<Instructors />} />
            <Route path="/courses"       element={<Courses />} />
            <Route path="/registrations" element={<Registrations />} />
            <Route path="/aggregations"  element={<Aggregations />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <AppLayout />
    </Router>
  );
}
