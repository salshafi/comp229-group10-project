
import { NavLink, Outlet, useNavigate } from 'react-router-dom';

import {
  Search,
  LayoutDashboard,
  PlusCircle,
  LogOut,
  Bell,
  CircleHelp,
  UserRound,
  Users
} from 'lucide-react';

import { useAuth } from '../context/AuthContext.jsx';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function signOut() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">

        <div className="brand">
          <img
            src="/findit-logo.png"
            alt="FindIt Campus Lost and Found"
            className="brand-logo"
          />
        </div>

        <div className="workspace-label">CAMPUS PORTAL</div>

        <nav className="side-nav">
          <NavLink to="/" end>
            <LayoutDashboard size={18} />
            Overview
          </NavLink>

          <NavLink to="/items">
            <Search size={18} />
            Browse items
          </NavLink>

          <NavLink to="/items/new">
            <PlusCircle size={18} />
            Report an item
          </NavLink>

          <NavLink to="/profile">
            <UserRound size={18} />
            My Profile
          </NavLink>

          {user?.role === 'admin' && (
            <NavLink to="/users">
              <Users size={18} />
              Users
            </NavLink>
          )}
        </nav>

        <div className="sidebar-bottom">

          <div className="help-card">
            <CircleHelp size={18} />
            <div>
              <strong>Need a hand?</strong>
              <span>Check the help desk</span>
            </div>
          </div>

          <NavLink to="/profile" className="profile-row">
            <span className="avatar">
              {user?.name?.[0]?.toUpperCase() || 'U'}
            </span>

            <span className="profile-info">
              <strong>{user?.name}</strong>
              <small>
                {user?.role === 'admin'
                  ? 'Administrator'
                  : 'Student account'}
              </small>
            </span>

            <UserRound size={17} />
          </NavLink>

          <button
            className="profile-row signout-row"
            onClick={signOut}
          >
            <span className="signout-icon">
              <LogOut size={17} />
            </span>

            <span className="profile-info">
              <strong>Sign Out</strong>
              <small>End your session</small>
            </span>
          </button>

        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">

          <div className="mobile-brand">
            <img
              src="/findit-logo.png"
              alt="FindIt"
              className="mobile-brand-logo"
            />
          </div>

          <div className="breadcrumb">
            Campus community <span>/</span>
            <strong>Lost &amp; Found</strong>
          </div>

          <div className="top-actions">
            <span className="secure-pill">
              <span />
              Campus space
            </span>

            <button
              className="icon-button"
              aria-label="Notifications"
            >
              <Bell size={18} />
            </button>

            <span className="avatar small">
              {user?.name?.[0]?.toUpperCase() || 'U'}
            </span>
          </div>
        </header>

        <div className="page-content">
          <Outlet />
        </div>

        <footer className="footer">
          FindIt <span>·</span> Helping campus belongings find their way home.
        </footer>
      </main>
    </div>
  );
}
