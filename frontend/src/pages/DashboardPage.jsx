import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import Seo from '../components/Seo';
import { dashboardContent } from '../content/dashboard';
import { getSession, isAuthenticated, logout } from '../utils/auth';
import './DashboardPage.css';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'seminar', label: 'Seminar' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'blogs', label: 'Blogs' },
];

export default function DashboardPage() {
  const navigate = useNavigate();
  const [activeNav, setActiveNav] = useState('dashboard');

  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }

  const session = getSession();
  const activeItem = NAV_ITEMS.find((item) => item.id === activeNav) || NAV_ITEMS[0];

  const onLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <>
      <Seo
        title="Admin Dashboard"
        description="Team Royal Victory admin dashboard — webinar registrations and activity overview."
      />

      <div className="admin-panel">
        <aside className="admin-panel__sidebar" aria-label="Admin navigation">
          <div className="admin-panel__brand">
            <p className="admin-panel__brand-kicker">TRV Admin</p>
            <p className="admin-panel__brand-name">Royal Victory</p>
          </div>

          <nav className="admin-panel__nav">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`admin-panel__nav-link${activeNav === item.id ? ' is-active' : ''}`}
                onClick={() => setActiveNav(item.id)}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="admin-panel__sidebar-foot">
            <p className="admin-panel__user">{session.memberId}</p>
            <button type="button" className="admin-panel__logout" onClick={onLogout}>
              Logout
            </button>
          </div>
        </aside>

        <div className="admin-panel__main">
          <header className="admin-panel__topbar">
            <div>
              <p className="admin-panel__eyebrow">Admin</p>
              <h1 id="dashboard-heading">{activeItem.label}</h1>
            </div>
            <Link to="/" className="admin-panel__site-link">
              View website
            </Link>
          </header>

          <section
            className="admin-panel__content"
            aria-labelledby="dashboard-heading"
          >
            {activeNav === 'dashboard' ? (
              <div className="admin-panel__cards">
                {dashboardContent.metrics.map((metric) => (
                  <article key={metric.id} className="admin-card">
                    <p className="admin-card__label">{metric.label}</p>
                    <p className="admin-card__value">
                      {metric.value.toLocaleString('en-IN')}
                    </p>
                    {metric.note ? (
                      <p className="admin-card__note">{metric.note}</p>
                    ) : null}
                  </article>
                ))}
              </div>
            ) : (
              <div className="admin-panel__placeholder">
                <p className="admin-panel__placeholder-title">{activeItem.label}</p>
                <p className="admin-panel__placeholder-text">
                  This section is ready for content. Manage {activeItem.label.toLowerCase()}{' '}
                  from here soon.
                </p>
              </div>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
