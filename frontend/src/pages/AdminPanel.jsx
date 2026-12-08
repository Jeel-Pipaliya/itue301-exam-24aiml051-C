import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

const AdminPanel = () => {
  const { token, role } = useAuth();
  const [users, setUsers] = useState([]);
  const [hubs, setHubs] = useState([]);
  const [parcels, setParcels] = useState([]);

  const [hubName, setHubName] = useState('');
  const [hubCity, setHubCity] = useState('');
  const [hubPincode, setHubPincode] = useState('');

  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (role !== 'admin') return;

    const loadAdminData = async () => {
      try {
        const [usersRes, hubsRes, parcelsRes] = await Promise.all([
          fetch(`${API_URL}/admin/users`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch(`${API_URL}/hubs`),
          fetch(`${API_URL}/admin/parcels`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        const [usersData, hubsData, parcelsData] = await Promise.all([
          usersRes.json(),
          hubsRes.json(),
          parcelsRes.json(),
        ]);

        if (usersRes.ok) setUsers(usersData.users || []);
        if (hubsRes.ok) setHubs(hubsData.hubs || []);
        if (parcelsRes.ok) setParcels(parcelsData.parcels || []);
      } catch {
        setError('Unable to load admin oversight data');
      }
    };

    loadAdminData();
  }, [role, token]);

  if (role !== 'admin') {
    return <Navigate to={role === 'agent' ? '/agent' : '/my-parcels'} replace />;
  }

  const handleCreateHub = async (e) => {
    e.preventDefault();
    setError('');
    setFeedback('');
    try {
      const res = await fetch(`${API_URL}/hubs`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: hubName,
          city: hubCity,
          pincode: hubPincode,
          isOperational: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to create hub');

      setHubs((prev) => [...prev, data.hub]);
      setHubName('');
      setHubCity('');
      setHubPincode('');
      setFeedback(`Hub "${data.hub.name}" created and cache invalidated.`);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleToggleHub = async (hubId) => {
    setError('');
    setFeedback('');
    try {
      const res = await fetch(`${API_URL}/hubs/${hubId}`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to update hub');

      setHubs((prev) => prev.map((h) => (h._id === hubId ? data.hub : h)));
      setFeedback(`Updated "${data.hub.name}" status.`);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleRoleChange = async (userId, nextRole) => {
    setError('');
    setFeedback('');
    try {
      const res = await fetch(`${API_URL}/admin/users/${userId}/role`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ role: nextRole }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to update role');

      setUsers((prev) => prev.map((u) => (u._id === userId ? data.user : u)));
      setFeedback(`Updated ${data.user.email} to role "${data.user.role}".`);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <>
      <main className="main-container">
        <div className="page-top">
          <div>
            <h1 className="serif-title">Admin Platform Control</h1>
            <p className="page-subtitle">
              Role-guarded (admin) · Manage hubs, user roles (customer / agent / admin), and fleet shipments.
            </p>
          </div>
          <span className="cache-badge">🛡 Role: admin</span>
        </div>

        <section className="pipeline-banner">
          <div className="pipeline-left">
            <img
              src="/images/hub-dispatch.svg"
              alt="Admin fleet oversight"
              className="banner-thumb"
            />
            <div className="stat-row">
              <div className="stat-box">
                <div className="stat-label">Users</div>
                <div className="stat-num">{users.length}</div>
              </div>
              <div className="stat-box">
                <div className="stat-label">Hubs</div>
                <div className="stat-num">{hubs.length}</div>
              </div>
              <div className="stat-box">
                <div className="stat-label">Parcels</div>
                <div className="stat-num">{parcels.length}</div>
              </div>
            </div>
          </div>
        </section>

        {error && <div className="alert alert-error">{error}</div>}
        {feedback && <div className="alert alert-success">{feedback}</div>}

        <div className="agent-grid">
          <section>
            <h2 className="section-heading">User Role Management</h2>
            <div className="queue-list" style={{ marginBottom: '1.5rem' }}>
              {users.map((u) => (
                <div key={u._id} className="queue-item">
                  <div>
                    <div style={{ fontWeight: 700 }}>{u.name}</div>
                    <div className="page-subtitle" style={{ fontSize: '0.8rem' }}>
                      {u.email}
                    </div>
                  </div>
                  <select
                    className="form-select"
                    style={{ width: 'auto', borderRadius: '9999px' }}
                    value={u.role}
                    onChange={(e) => handleRoleChange(u._id, e.target.value)}
                  >
                    <option value="customer">customer</option>
                    <option value="agent">agent</option>
                    <option value="admin">admin</option>
                  </select>
                </div>
              ))}
            </div>

            <h2 className="section-heading">All Platform Parcels</h2>
            <div className="queue-list">
              {parcels.length === 0 && (
                <div className="card-glass">No parcels booked yet.</div>
              )}
              {parcels.map((p) => (
                <div key={p._id} className="queue-item">
                  <div>
                    <div className="mono" style={{ fontWeight: 700, fontSize: '0.88rem' }}>
                      {p.trackingId}
                    </div>
                    <div className="page-subtitle" style={{ fontSize: '0.8rem' }}>
                      {p.customerId?.name || 'Customer'} → {p.destinationCity} · ₹{p.charge}
                    </div>
                  </div>
                  <span className="express-pill">{p.status}</span>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="section-heading">Add New Hub</h2>
            <form className="card-glass" onSubmit={handleCreateHub} style={{ marginBottom: '1.25rem' }}>
              <div className="form-group">
                <label className="form-label" htmlFor="hubName">Hub Name</label>
                <input
                  id="hubName"
                  className="form-input"
                  value={hubName}
                  onChange={(e) => setHubName(e.target.value)}
                  placeholder="Gandhinagar Hub"
                  required
                />
              </div>
              <div className="two-col">
                <div className="form-group">
                  <label className="form-label" htmlFor="hubCity">City</label>
                  <input
                    id="hubCity"
                    className="form-input"
                    value={hubCity}
                    onChange={(e) => setHubCity(e.target.value)}
                    placeholder="Gandhinagar"
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="hubPincode">6-digit Pincode</label>
                  <input
                    id="hubPincode"
                    className="form-input"
                    value={hubPincode}
                    onChange={(e) => setHubPincode(e.target.value)}
                    placeholder="382010"
                    pattern="\d{6}"
                    required
                  />
                </div>
              </div>
              <button type="submit" className="btn-navy">Create Hub</button>
            </form>

            <h2 className="section-heading">Hub Controls</h2>
            <div className="hub-list">
              {hubs.map((hub) => (
                <div key={hub._id} className="hub-card">
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.94rem' }}>{hub.name}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.2rem' }}>
                      <span className="mono" style={{ fontSize: '0.8rem', color: '#475569' }}>
                        {hub.pincode}
                      </span>
                      <span className={hub.isOperational ? 'hub-pill-op' : 'hub-pill-off'}>
                        {hub.isOperational ? 'Operational' : 'Offline'}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn-toggle"
                    onClick={() => handleToggleHub(hub._id)}
                  >
                    Toggle
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>

      <footer className="app-footer">
        <span>SwiftParcel Courier System · Admin Control Panel</span>
        <span className="mono">API /api/v1/admin/*</span>
      </footer>
    </>
  );
};

export default AdminPanel;
