import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

const LoginPage = () => {
  const { token, role, login } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (token) {
      const target =
        role === 'agent' ? '/agent' : role === 'admin' ? '/admin' : '/my-parcels';
      navigate(target, { replace: true });
    }
  }, [token, role, navigate]);

  const fillDemo = (type) => {
    setMode('login');
    setError('');
    setMessage('');
    if (type === 'agent') {
      setEmail('agent@swiftparcel.in');
      setPassword('Agent@123');
    } else if (type === 'admin') {
      setEmail('admin@swiftparcel.in');
      setPassword('Admin@123');
    } else {
      setEmail('customer@swiftparcel.in');
      setPassword('Customer@123');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setSubmitting(true);

    try {
      if (mode === 'register') {
        const res = await fetch(`${API_URL}/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, password, phone }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.message || 'Registration failed');
        }
        setMessage('Account created! Sign in with your email and password.');
        setMode('login');
        setPassword('');
      } else {
        const res = await fetch(`${API_URL}/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.message || 'Login failed');
        }
        login(data.customer, data.token);
        const target =
          data.customer.role === 'agent'
            ? '/agent'
            : data.customer.role === 'admin'
            ? '/admin'
            : '/my-parcels';
        navigate(target, { replace: true });
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <main className="main-container">
        <div className="login-grid">
          <section>
            <h1 className="hero-title">
              Book, track, and dispatch parcels in real time.
            </h1>
            <p className="page-subtitle" style={{ fontSize: '1rem', maxWidth: '490px' }}>
              Instant rupee rate calculation, live hub availability, and transparent
              status updates from pickup to doorstep delivery.
            </p>

            <div className="fleet-card">
              <img
                src="/images/van-fleet.svg"
                alt="SwiftParcel delivery fleet"
                className="fleet-img"
              />
              <div>
                <div style={{ marginBottom: '0.25rem' }}>
                  <span className="fleet-meta-tag">LIVE FLEET</span>
                  <span style={{ fontSize: '0.76rem', color: '#526071', fontWeight: 600 }}>
                    99.4% On-Time
                  </span>
                </div>
                <div style={{ fontWeight: 700, fontSize: '0.96rem' }}>
                  Express &amp; Standard Dispatch
                </div>
                <div style={{ fontSize: '0.8rem', color: '#526071', marginTop: '0.15rem' }}>
                  Real-time parcel tracking across Ahmedabad, Vadodara, Surat &amp; Rajkot hubs.
                </div>
              </div>
            </div>

            <div className="corridor-card">
              <div className="corridor-header">
                <span>Active Gujarat Corridor</span>
                <span className="express-pill">EXPRESS · 1.5x</span>
              </div>

              <div className="corridor-map">
                <svg viewBox="0 0 360 110" width="100%" height="110" role="img" aria-label="Route corridor preview">
                  <path
                    d="M 42 74 Q 115 18 180 56 T 316 42"
                    fill="none"
                    stroke="#3b66a8"
                    strokeWidth="2.5"
                    strokeDasharray="6 5"
                  />
                  <circle cx="42" cy="74" r="6" fill="#243e8b" />
                  <circle cx="42" cy="74" r="2.2" fill="#ffffff" />
                  <text x="42" y="96" textAnchor="middle" fontSize="11" fontWeight="600" fill="#1e293b">
                    Ahmedabad
                  </text>

                  <circle cx="180" cy="56" r="5.5" fill="#2563eb" />
                  <circle cx="180" cy="56" r="2" fill="#ffffff" />
                  <text x="180" y="76" textAnchor="middle" fontSize="11" fontWeight="600" fill="#1e293b">
                    Vadodara
                  </text>

                  <circle cx="316" cy="42" r="6.5" fill="#15803d" />
                  <circle cx="316" cy="42" r="2.4" fill="#ffffff" />
                  <text x="316" y="64" textAnchor="middle" fontSize="11" fontWeight="600" fill="#1e293b">
                    Surat
                  </text>
                </svg>
              </div>

              <div className="corridor-footer">
                <span className="mono" style={{ color: '#243e8b', fontWeight: 700 }}>
                  SP-20261208-4821
                </span>
                <span style={{ color: '#334155', fontWeight: 600 }}>
                  2 kg Express &nbsp;<strong>₹135</strong>
                </span>
              </div>
            </div>
          </section>

          <section className="card-glass">
            <div className="segmented-tabs">
              <button
                type="button"
                className={`segmented-tab ${mode === 'login' ? 'active' : ''}`}
                onClick={() => {
                  setMode('login');
                  setError('');
                  setMessage('');
                }}
              >
                Sign In
              </button>
              <button
                type="button"
                className={`segmented-tab ${mode === 'register' ? 'active' : ''}`}
                onClick={() => {
                  setMode('register');
                  setError('');
                  setMessage('');
                }}
              >
                Register
              </button>
            </div>

            <h2 className="serif-title" style={{ fontSize: '1.45rem' }}>
              {mode === 'login' ? 'Welcome back' : 'Create your account'}
            </h2>
            <p className="page-subtitle" style={{ marginBottom: '1.1rem' }}>
              {mode === 'login'
                ? 'Sign in with your SwiftParcel credentials to book or manage parcels.'
                : 'Register as a SwiftParcel customer to start shipping.'}
            </p>

            {error && <div className="alert alert-error">{error}</div>}
            {message && <div className="alert alert-success">{message}</div>}

            <form onSubmit={handleSubmit}>
              {mode === 'register' && (
                <>
                  <div className="form-group">
                    <label className="form-label" htmlFor="name">
                      Full Name
                    </label>
                    <input
                      id="name"
                      className="form-input"
                      type="text"
                      placeholder="Aarav Patel"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="phone">
                      Phone Number
                    </label>
                    <input
                      id="phone"
                      className="form-input"
                      type="tel"
                      placeholder="9876543210"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>
                </>
              )}

              <div className="form-group">
                <label className="form-label" htmlFor="email">
                  Email Address
                </label>
                <div className="input-wrap">
                  <span className="input-icon">✉</span>
                  <input
                    id="email"
                    className="form-input has-icon"
                    type="email"
                    placeholder="customer@swiftparcel.in"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="password">
                  Password
                </label>
                <div className="input-wrap">
                  <span className="input-icon">🔒</span>
                  <input
                    id="password"
                    className="form-input has-icon"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className="eye-btn"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? '🙈' : '👁'}
                  </button>
                </div>
              </div>

              {mode === 'login' && (
                <div className="demo-row">
                  <span>Quick demo account:</span>
                  <div className="demo-pills">
                    <button
                      type="button"
                      className="demo-pill"
                      onClick={() => fillDemo('customer')}
                    >
                      Customer
                    </button>
                    <button
                      type="button"
                      className="demo-pill"
                      onClick={() => fillDemo('agent')}
                    >
                      Agent
                    </button>
                    <button
                      type="button"
                      className="demo-pill"
                      onClick={() => fillDemo('admin')}
                    >
                      Admin
                    </button>
                  </div>
                </div>
              )}

              <button type="submit" className="btn-navy" disabled={submitting}>
                {submitting
                  ? 'Please wait...'
                  : mode === 'login'
                  ? 'Sign In to SwiftParcel'
                  : 'Register Account'}
              </button>
            </form>
          </section>
        </div>
      </main>

      <footer className="app-footer">
        <span>SwiftParcel Courier System · JWT Auth &amp; Role-Guarded Routes</span>
        <span className="mono">API /api/v1/auth/login</span>
      </footer>
    </>
  );
};

export default LoginPage;
