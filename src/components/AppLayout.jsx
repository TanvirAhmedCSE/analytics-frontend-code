import { useEffect, useState } from 'react';
import { NavLink, Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../auth';
import { APP_NAME } from '../config';

const PHONE_QUERY = '(max-width: 800px)';
const isPhone = () => window.matchMedia(PHONE_QUERY).matches;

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

  return (
    <div className={`shell${collapsed ? ' collapsed' : ''}`}>
      <header className="topbar">
        <button type="button" className="menu-btn" aria-label="Open menu" onClick={showMenu}>
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
            <path d="M3 5h14M3 10h14M3 15h14" />
          </svg>
        </button>
        <div className="brand">{APP_NAME}</div>
      </header>
      {menuOpen && <div className="backdrop show" onClick={hideMenu} />}
      <aside className={`sidebar${menuOpen ? ' open' : ''}`}>
        <button type="button" className="sidebar-close" aria-label="Hide menu" onClick={hideMenu}>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 2.5L4.5 7L9 11.5" />
          </svg>
        </button>
        <div className="brand">{APP_NAME}</div>
        <nav>
          <NavLink to="/" end>
            Dashboard
          </NavLink>
          {user.role === 'ADMIN' && <NavLink to="/users">Users</NavLink>}
          <NavLink to="/settings">Settings</NavLink>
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
      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}
