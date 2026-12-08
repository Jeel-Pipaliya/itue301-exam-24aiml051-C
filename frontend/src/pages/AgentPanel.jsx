import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

const AgentPanel = () => {
  const { token, role } = useAuth();
  const [hubs, setHubs] = useState([]);
  const [parcelId, setParcelId] = useState('');
  const [nextStatus, setNextStatus] = useState('in-transit');
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (role !== 'agent') return;
    const loadHubs = async () => {
      try {
        const res = await fetch(`${API_URL}/hubs`);
        const data = await res.json();
        if (res.ok) {
          setHubs(data.hubs || []);
        }
      } catch {
        // Ignore initial hub load errors in placeholder panel
      }
    };
    loadHubs();
  }, [role]);

  if (role !== 'agent') {
    return <Navigate to="/my-parcels" replace />;
  }

  const handleToggleHub = async (hubId) => {
    setError('');
    setFeedback('');
    try {
      const res = await fetch(`${API_URL}/hubs/${hubId}`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to update hub');
      setHubs((prev) => prev.map((h) => (h._id === hubId ? data.hub : h)));
      setFeedback(`Updated hub "${data.hub.name}" operational status.`);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    setError('');
    setFeedback('');
    try {
      const res = await fetch(`${API_URL}/parcels/${parcelId.trim()}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to update parcel status');
      setFeedback(
        `Parcel ${data.parcel.trackingId} transitioned to "${data.parcel.status}".`
      );
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="container">
      <div className="card">
        <div className="page-header">
          <h1 className="page-title">Agent Operations Panel</h1>
        </div>

        <p style={{ color: '#475569', marginBottom: '1.25rem' }}>
          Delivery Agent workspace for advancing parcel status transitions and managing
          hub availability.
        </p>

        {error && <div className="alert alert-error">{error}</div>}
        {feedback && <div className="alert alert-success">{feedback}</div>}

        <h2 style={{ fontSize: '1.1rem', marginBottom: '0.75rem' }}>
          Parcel Status Updates
        </h2>
        <form onSubmit={handleStatusUpdate} style={{ marginBottom: '2rem' }}>
          <div className="form-group">
            <label className="form-label" htmlFor="agentParcelId">
              Parcel ID
            </label>
            <input
              id="agentParcelId"
              className="form-input"
              type="text"
              placeholder="Enter MongoDB Parcel _id"
              value={parcelId}
              onChange={(e) => setParcelId(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="agentNextStatus">
              Next Status (booked → in-transit → out-for-delivery → delivered)
            </label>
            <select
              id="agentNextStatus"
              className="form-select"
              value={nextStatus}
              onChange={(e) => setNextStatus(e.target.value)}
            >
              <option value="in-transit">in-transit</option>
              <option value="out-for-delivery">out-for-delivery</option>
              <option value="delivered">delivered</option>
            </select>
          </div>
          <button type="submit" className="btn btn-primary">
            Update Parcel Status
          </button>
        </form>

        <h2 style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>
          Hub Operational Controls
        </h2>
        <div className="hub-list">
          {hubs.map((hub) => (
            <div key={hub._id} className="hub-item">
              <div>
                <strong>{hub.name}</strong> ({hub.city} - {hub.pincode}) —{' '}
                <span>{hub.isOperational ? 'Operational' : 'Offline'}</span>
              </div>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => handleToggleHub(hub._id)}
              >
                Toggle Status
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AgentPanel;
