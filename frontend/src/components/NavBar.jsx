import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NavBar = () => {
  const { customer, token, role, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const homePath = !token
    ? '/'
    : role === 'agent'
    ? '/agent'
    : role === 'admin'
    ? '/admin'
    : '/my-parcels';

  return (
    <header className="navbar">
      <Link to={homePath} className="navbar-brand">
        <div className="brand-icon" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="1" y="3" width="15" height="13" rx="2" />
            <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
            <circle cx="5.5" cy="18.5" r="2.5" />
            <circle cx="18.5" cy="18.5" r="2.5" />
          </svg>
        </div>
        <div className="brand-text-wrap">
          <span className="brand-title">SwiftParcel</span>
          <span className="brand-subtitle">
            {token ? 'Courier Platform' : 'Regional Courier Network'}
          </span>
        </div>
      </Link>

      {token && (
        <nav className="navbar-center">
          {role === 'customer' && (
            <>
              <Link
                to="/book"
                className={`nav-pill ${pathname === '/book' ? 'active' : ''}`}
              >
                Book Parcel
              </Link>
              <Link
                to="/my-parcels"
                className={`nav-pill ${pathname === '/my-parcels' ? 'active' : ''}`}
              >
                My Parcels
              </Link>
            </>
          )}
          {role === 'agent' && (
            <Link
              to="/agent"
              className={`nav-pill ${pathname === '/agent' ? 'active' : ''}`}
            >
              Agent Panel
            </Link>
          )}
          {role === 'admin' && (
            <Link
              to="/admin"
              className={`nav-pill ${pathname === '/admin' ? 'active' : ''}`}
            >
              Admin Panel
            </Link>
          )}
        </nav>
      )}

      <div className="navbar-right">
        {!token ? (
          <span className="dispatch-chip">⚡ Live Hub Dispatch</span>
        ) : (
          <>
            <span className={`user-chip ${role === 'agent' || role === 'admin' ? 'agent' : ''}`}>
              {role === 'agent' || role === 'admin'
                ? `${customer?.name} · ${role}`
                : customer?.name}
            </span>
            <button type="button" className="logout-btn" onClick={handleLogout}>
              Logout
            </button>
          </>
        )}
      </div>
    </header>
  );
};

export default NavBar;
