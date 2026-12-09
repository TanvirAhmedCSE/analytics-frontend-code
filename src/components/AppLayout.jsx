import { useEffect, useState } from 'react';
import { NavLink, Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../auth';
import { APP_NAME } from '../config';

const PHONE_QUERY = '(max-width: 800px)';
const isPhone = () => window.matchMedia(PHONE_QUERY).matches;

const icon = (d) => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    {d}
  </svg>
);
const ICONS = {
  dashboard: icon(<path d="M3 3h5.5v7H3zM11.5 3H17v4h-5.5zM3 13h5.5v4H3zM11.5 10H17v7h-5.5z" />),
  users: icon(<path d="M7 9a3 3 0 100-6 3 3 0 000 6zm-5 8a5 5 0 0110 0M14 9a2.5 2.5 0 100-5m1.5 8.2A4.5 4.5 0 0118 16" />),
  settings: icon(<path d="M10 12.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5zM16 10l1.4-1-1.2-2-1.7.4a5.5 5.5 0 00-1.4-.8L12.7 5h-2.4l-.4 1.6c-.5.2-1 .5-1.4.8L6.8 6.9l-1.2 2L7 10l-1.4 1 1.2 2 1.7-.4c.4.3.9.6 1.4.8l.4 1.6h2.4l.4-1.6c.5-.2 1-.5 1.4-.8l1.7.4 1.2-2L16 10z" />),
};

// breadcrumb shown at the top of every page: [section, page]
const CRUMBS = {
  '/': ['Pages', 'Dashboard'],
  '/users': ['Pages', 'Users'],
  '/settings': ['Account', 'Settings'],
};

export default function AppLayout() {
  const { user, loading, logout } = useAuth();
  const { pathname } = useLocation();

  // phone: slide-out drawer, closed by default
  const [menuOpen, setMenuOpen] = useState(false);
  // desktop / tablet: sidebar can be hidden, and the choice is remembered
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem('sidebar') === 'collapsed';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('sidebar', collapsed ? 'collapsed' : 'open');
    } catch {
      /* ignore */
    }
  }, [collapsed]);

  // phone menu: close after navigating, and on Escape
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  function showMenu() {
    if (isPhone()) setMenuOpen(true);
    else setCollapsed(false);
  }

  function hideMenu() {
    if (isPhone()) setMenuOpen(false);
    else setCollapsed(true);
  }

  if (loading) {
    return (
      <div className="splash">
        <span className="spinner lg" />
        <p>Loading. The server may be waking up.</p>
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;

  const initial = (user.name.trim()[0] || '?').toUpperCase();
  const [section, page] = CRUMBS[pathname] ?? ['Pages', ''];

  return (
    <div className={`shell${collapsed ? ' collapsed' : ''}`}>
      {menuOpen && <div className="backdrop show" onClick={hideMenu} />}
      <aside className={`sidebar${menuOpen ? ' open' : ''}`}>
        <button type="button" className="sidebar-close" aria-label="Hide menu" onClick={hideMenu}>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 2.5L4.5 7L9 11.5" />
          </svg>
        </button>
        <div className="sidebar-head">
          <div className="brand">{APP_NAME}</div>
        </div>
        <nav>
          <NavLink to="/" end>
            {ICONS.dashboard} Dashboard
          </NavLink>
          {user.role === 'ADMIN' && (
            <NavLink to="/users">
              {ICONS.users} Users
            </NavLink>
          )}
          <p className="nav-label">Account</p>
          <NavLink to="/settings">
            {ICONS.settings} Settings
          </NavLink>
        </nav>
        <div className="user-block">
          <div className="avatar">{initial}</div>
          <div className="user-text">
            <strong>{user.name}</strong>
            <span>{user.email}</span>
            <span className={`badge ${user.role === 'ADMIN' ? 'badge-admin' : ''}`}>{user.role}</span>
          </div>
        </div>
        <button className="btn btn-ghost" onClick={logout}>
          Log out
        </button>
      </aside>
      <div className="main">
        <header className="topbar">
          <button type="button" className="menu-btn" aria-label="Open menu" onClick={showMenu}>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              <path d="M3 5h14M3 10h14M3 15h14" />
            </svg>
          </button>
          <nav className="crumbs" aria-label="Breadcrumb">
            <span>{section}</span>
            <span className="sep">/</span>
            <strong>{page}</strong>
          </nav>
          <div className="topbar-user">
            <div className="avatar sm">{initial}</div>
            <span>{user.name}</span>
          </div>
        </header>
        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
