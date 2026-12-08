import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

const STATUS_BADGE = {
  booked: { backgroundColor: '#dbeafe', color: '#1d4ed8' },
  'in-transit': { backgroundColor: '#ffedd5', color: '#c2410c' },
  'out-for-delivery': { backgroundColor: '#f3e8ff', color: '#7e22ce' },
  delivered: { backgroundColor: '#bbf7d0', color: '#15803d' },
  cancelled: { backgroundColor: '#f1f5f9', color: '#475569' },
};

const AgentPanel = () => {
  const { token, role } = useAuth();
  const [hubs, setHubs] = useState([]);
  const [parcels, setParcels] = useState([]);
  const [cacheHeader, setCacheHeader] = useState('MISS');
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (role !== 'agent') return;

    const loadData = async () => {
      try {
        const [hubRes, parcelRes] = await Promise.all([
          fetch(`${API_URL}/hubs`),
          fetch(`${API_URL}/parcels`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        const xCache = hubRes.headers.get('X-Cache');
        const hubData = await hubRes.json();
        if (hubRes.ok) {
          setHubs(hubData.hubs || []);
          setCacheHeader(xCache || hubData.cacheStatus || 'MISS');
        }

        const parcelData = await parcelRes.json();
        if (parcelRes.ok) {
          setParcels(parcelData.parcels || []);
        }
      } catch {
        setError('Unable to load dispatch queue');
      }
    };

    loadData();
  }, [role, token]);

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
      setCacheHeader('INVALIDATED');
      setFeedback(`Updated "${data.hub.name}" and invalidated hubs cache.`);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleAdvanceStatus = async (parcel) => {
    const idx = FLOW.indexOf(parcel.status);
    if (idx === -1 || idx >= FLOW.length - 1) return;
    const nextStatus = FLOW[idx + 1];

    setError('');
    setFeedback('');
    try {
      const res = await fetch(`${API_URL}/parcels/${parcel._id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to advance parcel status');

      setParcels((prev) => prev.map((p) => (p._id === parcel._id ? data.parcel : p)));
      setFeedback(`${data.parcel.trackingId} moved to ${data.parcel.status}.`);
    } catch (err) {
      setError(err.message);
    }
  };

  const activeParcels = parcels.filter(
    (p) => p.status !== 'delivered' && p.status !== 'cancelled'
  );
  const onlineHubsCount = hubs.filter((h) => h.isOperational).length;

  return (
    <>
      <main className="main-container">
        <div className="page-top">
          <div>
            <h1 className="serif-title">Agent Dispatch &amp; Hub Control</h1>
            <p className="page-subtitle">
              Lazy-loaded chunk via React.lazy + Suspense · Role-guarded (agent) operations.
            </p>
          </div>
          <span className="cache-badge">⚙ X-Cache: {cacheHeader} (hubs:all)</span>
        </div>

        <section className="pipeline-banner">
          <div className="pipeline-left">
            <img
              src="/images/hub-dispatch.svg"
              alt="Regional hub warehouse"
              className="banner-thumb"
            />
            <div>
              <div
                className="mono"
                style={{ fontSize: '0.72rem', fontWeight: 700, color: '#243e8b', letterSpacing: '0.04em' }}
              >
                NODE-CACHE 60s TTL · EVENTEMITTER ASYNC
              </div>
              <div style={{ fontWeight: 700, fontSize: '1.08rem', marginTop: '0.15rem' }}>
                Regional Hub &amp; Parcel Pipeline
              </div>
              <div style={{ fontSize: '0.82rem', color: '#526071', marginTop: '0.15rem' }}>
                Advance parcels forward one stage at a time or toggle hub availability to invalidate cache.
              </div>
            </div>
          </div>

          <div className="hubs-online-box">
            <div className="stat-label">Hubs Online</div>
            <div className="stat-num">
              {onlineHubsCount} / {hubs.length}
            </div>
          </div>
        </section>

        {error && <div className="alert alert-error">{error}</div>}
        {feedback && <div className="alert alert-success">{feedback}</div>}

        <div className="agent-grid">
          <section>
            <h2 className="section-heading">Active Parcel Status Queue</h2>
            <div className="queue-list">
              {activeParcels.length === 0 && (
                <div className="card-glass">No active parcels in the dispatch queue.</div>
              )}
              {activeParcels.map((parcel) => {
                const idx = FLOW.indexOf(parcel.status);
                const nextStatus = idx >= 0 && idx < FLOW.length - 1 ? FLOW[idx + 1] : null;
                const badgeStyle = STATUS_BADGE[parcel.status] || STATUS_BADGE.cancelled;

                return (
                  <div key={parcel._id} className="queue-item">
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span className="mono" style={{ fontWeight: 700, fontSize: '0.92rem' }}>
                          {parcel.trackingId}
                        </span>
                        <span className="status-pill" style={badgeStyle}>
                          {parcel.status}
                        </span>
                      </div>
                      <div className="page-subtitle" style={{ fontSize: '0.82rem' }}>
                        Destination: {parcel.destinationCity} · {Number(parcel.weightKg).toFixed(1)} kg
                      </div>
                    </div>

                    {nextStatus && (
                      <button
                        type="button"
                        className="btn-advance"
                        onClick={() => handleAdvanceStatus(parcel)}
                      >
                        ➔ Move to {nextStatus}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          <section>
            <h2 className="section-heading">Hub Operational Status</h2>
            <div className="hub-list">
              {hubs.map((hub) => (
                <div key={hub._id} className="hub-card">
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.96rem' }}>{hub.name}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.25rem' }}>
                      <span className="mono" style={{ fontSize: '0.82rem', color: '#475569' }}>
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
        <span>SwiftParcel Courier System · Lazy Chunk AgentPanel.js</span>
        <span className="mono">PATCH /api/v1/parcels/:id/status</span>
      </footer>
    </>
  );
};

export default AgentPanel;
