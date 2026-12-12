import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import Logo from '../components/Logo';
import Seo from '../components/Seo';
import { dashboardContent } from '../content/dashboard';
import AchieversAdmin from './AchieversAdmin';
import BlogAdmin from './BlogAdmin';
import GalleryAdmin from './GalleryAdmin';
import RolesAdmin from './RolesAdmin';
import SeminarAdmin from './SeminarAdmin';
import WebsiteInquiry from './WebsiteInquiry';
import {
  adminFetch,
  getSession,
  getStaffRole,
  isAuthenticated,
  logout,
  rememberPassword,
  updateSession,
} from '../utils/auth';
import './DashboardPage.css';

const SIDEBAR_KEY = 'trv_admin_sidebar_hidden';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', roles: ['admin'] },
  { id: 'seminar', label: 'Seminar', roles: ['admin', 'seminar', 'both'] },
  { id: 'gallery', label: 'Gallery', roles: ['admin'] },
  { id: 'blogs', label: 'Blogs', roles: ['admin'] },
  { id: 'achievers', label: 'Achievers', roles: ['admin'] },
  { id: 'inquiry', label: 'Website Inquiry', roles: ['admin', 'inquiry', 'both'] },
  { id: 'roles', label: 'Roles', roles: ['admin'] },
  { id: 'password', label: 'Change password', roles: ['admin'] },
];

function defaultNav(role) {
  if (role === 'seminar' || role === 'both') return 'seminar';
  if (role === 'inquiry') return 'inquiry';
  return 'dashboard';
}

function roleEyebrow(role) {
  if (role === 'seminar') return 'Seminar lead';
  if (role === 'inquiry') return 'Website Inquiry lead';
  if (role === 'both') return 'Seminar + Website Inquiry';
  return 'Admin';
}

function ChangePassword() {
  const [form, setForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [status, setStatus] = useState('idle');
  const [message, setMessage] = useState('');

  function update(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function onSubmit(event) {
    event.preventDefault();
    if (status === 'saving') return;
    if (form.newPassword.length < 8) {
      setStatus('error');
      setMessage('Use a new password of at least 8 characters.');
      return;
    }
    if (form.newPassword !== form.confirmPassword) {
      setStatus('error');
      setMessage('New password and confirmation do not match.');
      return;
    }

    setStatus('saving');
    setMessage('');
    try {
      const response = await adminFetch('/api/admin/password', {
        method: 'POST',
        body: JSON.stringify({
          currentPassword: form.currentPassword,
          newPassword: form.newPassword,
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) {
        setStatus('error');
        setMessage(data.message || 'Unable to update the password.');
        return;
      }
      rememberPassword(form.newPassword);
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setStatus('saved');
      setMessage('Password updated. Use it the next time you sign in.');
    } catch {
      setStatus('error');
      setMessage('Unable to update the password.');
    }
  }

  return (
    <div className="password-admin">
      <p>Enter the current password, then choose a new one.</p>
      <form onSubmit={onSubmit}>
        <label>
          Current password
          <input
            name="currentPassword"
            type="password"
            autoComplete="current-password"
            value={form.currentPassword}
            onChange={update}
            required
          />
        </label>
        <label>
          New password
          <input
            name="newPassword"
            type="password"
            autoComplete="new-password"
            value={form.newPassword}
            onChange={update}
            required
            minLength={8}
          />
        </label>
        <label>
          Confirm new password
          <input
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            value={form.confirmPassword}
            onChange={update}
            required
            minLength={8}
          />
        </label>
        <button type="submit" disabled={status === 'saving'}>
          {status === 'saving' ? 'Saving…' : 'Save password'}
        </button>
      </form>
      {message ? (
        <p className={`password-admin__note password-admin__note--${status === 'saved' ? 'ok' : 'error'}`}>
          {message}
        </p>
      ) : null}
    </div>
  );
}

export default function DashboardPage() {
  const navigate = useNavigate();
  const session = getSession();
  const [staffRole, setStaffRole] = useState(() => getStaffRole());
  const navItems = useMemo(
    () => NAV_ITEMS.filter((item) => item.roles.includes(staffRole || 'admin')),
    [staffRole],
  );
  const [activeNav, setActiveNav] = useState(() => defaultNav(getStaffRole()));
  const [metrics, setMetrics] = useState(dashboardContent.metrics);
  const [sidebarHidden, setSidebarHidden] = useState(() => {
    try {
      return localStorage.getItem(SIDEBAR_KEY) === '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    let cancelled = false;
    adminFetch('/api/admin/me')
      .then(async (response) => {
        const data = await response.json().catch(() => ({}));
        if (!response.ok || !data.ok || cancelled) return;
        updateSession({
          role: data.role,
          name: data.name || '',
          token: data.token || undefined,
          memberId: data.memberId,
        });
        setStaffRole(data.role || 'admin');
      })
      .catch(() => {
        /* Keep the signed-in role if the refresh request fails. */
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!navItems.some((item) => item.id === activeNav)) {
      setActiveNav(defaultNav(staffRole));
    }
  }, [activeNav, navItems, staffRole]);

  const toggleSidebar = () => {
    setSidebarHidden((hidden) => {
      const next = !hidden;
      try {
        localStorage.setItem(SIDEBAR_KEY, next ? '1' : '0');
      } catch {
        /* The panel still toggles for this visit. */
      }
      return next;
    });
  };

  const loadSummary = useCallback(async () => {
    if (!isAuthenticated()) return;
    try {
      const response = await adminFetch('/api/admin/seminar/summary');
      const data = await response.json();
      if (!response.ok || !data.ok) return;
      const values = {
        'webinar-registration': data.registrations,
        'gallery-photos': data.galleryPhotos,
        'blog-photos': data.blogPhotos,
        enquiries: data.enquiries,
      };
      setMetrics((current) =>
        current.map((metric) =>
          Object.prototype.hasOwnProperty.call(values, metric.id)
            ? { ...metric, value: Number(values[metric.id]) || 0 }
            : metric,
        ),
      );
    } catch {
      /* Keep the last known count if the summary request fails. */
    }
  }, []);

  useEffect(() => {
    loadSummary();
  }, [loadSummary]);

  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }

  const activeItem = navItems.find((item) => item.id === activeNav) || navItems[0];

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

      <div className={`admin-panel${sidebarHidden ? ' admin-panel--sidebar-hidden' : ''}`}>
        <aside
          className="admin-panel__sidebar"
          id="admin-sidebar"
          aria-label="Admin navigation"
          hidden={sidebarHidden}
        >
          <div className="admin-panel__brand">
            <Logo />
          </div>

          <nav className="admin-panel__nav">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`admin-panel__nav-link${activeNav === item.id ? ' is-active' : ''}`}
                onClick={() => {
                  setActiveNav(item.id);
                  if (item.id === 'dashboard') loadSummary();
                }}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="admin-panel__sidebar-foot">
            <p className="admin-panel__user">{session.memberId}</p>
            <button type="button" className="admin-panel__hide-sidebar" onClick={toggleSidebar}>
              Hide sidebar
            </button>
            <button type="button" className="admin-panel__logout" onClick={onLogout}>
              Logout
            </button>
          </div>
        </aside>

        <div className="admin-panel__main">
          <header className="admin-panel__topbar">
            <div className="admin-panel__topbar-title">
              <button
                type="button"
                className="admin-panel__sidebar-toggle"
                aria-expanded={!sidebarHidden}
                aria-controls="admin-sidebar"
                onClick={toggleSidebar}
              >
                {sidebarHidden ? 'Show sidebar' : 'Hide sidebar'}
              </button>
              <div>
                <p className="admin-panel__eyebrow">{roleEyebrow(staffRole)}</p>
                <h1 id="dashboard-heading">{activeItem?.label || 'Dashboard'}</h1>
              </div>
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
                {metrics.map((metric) => (
                  <button
                    key={metric.id}
                    type="button"
                    className="admin-card"
                    onClick={() => setActiveNav(metric.target)}
                  >
                    <p className="admin-card__label">{metric.label}</p>
                    <p className="admin-card__value">
                      {metric.value.toLocaleString('en-IN')}
                    </p>
                    {metric.note ? (
                      <p className="admin-card__note">{metric.note}</p>
                    ) : null}
                  </button>
                ))}
              </div>
            ) : activeNav === 'seminar' ? (
              <SeminarAdmin onChange={loadSummary} />
            ) : activeNav === 'gallery' ? (
              <GalleryAdmin />
            ) : activeNav === 'blogs' ? (
              <BlogAdmin />
            ) : activeNav === 'achievers' ? (
              <AchieversAdmin />
            ) : activeNav === 'inquiry' ? (
              <WebsiteInquiry />
            ) : activeNav === 'roles' ? (
              <RolesAdmin />
            ) : activeNav === 'password' ? (
              <ChangePassword />
            ) : (
              <div className="admin-panel__placeholder">
                <p className="admin-panel__placeholder-title">{activeItem?.label}</p>
                <p className="admin-panel__placeholder-text">
                  This section is ready for content. Manage {activeItem?.label?.toLowerCase()}{' '}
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
