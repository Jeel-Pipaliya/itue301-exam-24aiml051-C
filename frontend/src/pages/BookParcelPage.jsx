import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

const BookParcelPage = () => {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [hubs, setHubs] = useState([]);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('2');
  const [serviceType, setServiceType] = useState('express');

  const [loadingHubs, setLoadingHubs] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedParcel, setBookedParcel] = useState(null);

  useEffect(() => {
    const fetchHubs = async () => {
      try {
        const res = await fetch(`${API_URL}/hubs`);
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.message || 'Failed to load hubs');
        }
        const hubList = data.hubs || [];
        setHubs(hubList);
        const firstOperational = hubList.find((h) => h.isOperational);
        if (firstOperational) {
          setOriginHubId(firstOperational._id);
        } else if (hubList.length > 0) {
          setOriginHubId(hubList[0]._id);
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoadingHubs(false);
      }
    };

    fetchHubs();
  }, []);

  // Derived during render from weightKg and serviceType (not stored in separate state)
  const numericWeight = parseFloat(weightKg);
  const validWeight = Number.isFinite(numericWeight) && numericWeight > 0 ? numericWeight : 0;
  const estimatedCharge =
    validWeight > 0
      ? Math.round((50 + 20 * validWeight) * (serviceType === 'express' ? 1.5 : 1))
      : 0;

  const selectedHub = hubs.find((h) => h._id === originHubId);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBookedParcel(null);
    setSubmitting(true);

    try {
      const res = await fetch(`${API_URL}/parcels`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          originHubId,
          destinationCity,
          weightKg: numericWeight,
          serviceType,
        }),
      });

      if (res.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to book parcel');
      }

      setBookedParcel(data.parcel);
      setDestinationCity('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <main className="main-container">
        <div className="page-top">
          <div>
            <h1 className="serif-title">Book a New Parcel</h1>
            <p className="page-subtitle">
              Select an operational origin hub, enter destination and weight, and review your live estimated charge.
            </p>
          </div>
        </div>

        <div className="book-grid">
          <section className="card-glass">
            {error && <div className="alert alert-error">{error}</div>}

            {bookedParcel && (
              <div className="alert alert-success">
                Parcel booked! Tracking ID: <strong className="mono">{bookedParcel.trackingId}</strong> (Charge: ₹{bookedParcel.charge})
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label" htmlFor="originHubId">
                  Origin Hub
                </label>
                <select
                  id="originHubId"
                  className="form-select"
                  value={originHubId}
                  onChange={(e) => setOriginHubId(e.target.value)}
                  disabled={loadingHubs}
                  required
                >
                  {hubs.length === 0 && <option value="">No hubs available</option>}
                  {hubs.map((hub) => (
                    <option key={hub._id} value={hub._id}>
                      {hub.name} ({hub.pincode}) — {hub.isOperational ? 'Operational' : 'Offline'}
                    </option>
                  ))}
                </select>
                <div className="field-hint">
                  Cached from GET /api/v1/hubs · Non-operational hubs are blocked
                </div>
              </div>

              <div className="two-col">
                <div className="form-group">
                  <label className="form-label" htmlFor="destinationCity">
                    Destination City
                  </label>
                  <input
                    id="destinationCity"
                    className="form-input"
                    type="text"
                    placeholder="Vadodara"
                    value={destinationCity}
                    onChange={(e) => setDestinationCity(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="weightKg">
                    Weight (kg)
                  </label>
                  <input
                    id="weightKg"
                    className="form-input"
                    type="number"
                    step="0.1"
                    min="0.1"
                    max="30"
                    value={weightKg}
                    onChange={(e) => setWeightKg(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <span className="form-label">Service Type</span>
                <div className="service-cards">
                  <button
                    type="button"
                    className={`service-option ${serviceType === 'standard' ? 'active-standard' : ''}`}
                    onClick={() => setServiceType('standard')}
                  >
                    <div>
                      <div className="service-title">Standard</div>
                      <div className="service-desc">₹50 + ₹20/kg · 2–3 days</div>
                    </div>
                    <span aria-hidden="true">📦</span>
                  </button>

                  <button
                    type="button"
                    className={`service-option ${serviceType === 'express' ? 'active-express' : ''}`}
                    onClick={() => setServiceType('express')}
                  >
                    <div>
                      <div className="service-title">Express</div>
                      <div className="service-desc">1.5× priority · Next day</div>
                    </div>
                    <span aria-hidden="true">⚡</span>
                  </button>
                </div>
              </div>

              <div className="estimate-banner">
                <div>
                  <div className="estimate-caption">Derived during render</div>
                  <div className="estimate-value">Estimated charge: ₹{estimatedCharge}</div>
                </div>
                <span className="formula-pill">
                  {serviceType === 'express'
                    ? `(50 + 20×${validWeight}) × 1.5`
                    : `50 + 20×${validWeight}`}
                </span>
              </div>

              <button
                type="submit"
                className="btn-navy"
                disabled={submitting || loadingHubs}
              >
                {submitting ? 'Booking Parcel...' : '➤ Book Parcel Now'}
              </button>
            </form>
          </section>

          <aside className="preview-card">
            <div className="preview-header">
              <strong style={{ fontSize: '1.05rem' }}>Live Dispatch Preview</strong>
              <span className="express-pill">
                {serviceType === 'express' ? 'EXPRESS' : 'STANDARD'}
              </span>
            </div>

            <img
              src="/images/scooter-delivery.svg"
              alt="Courier dispatch rider"
              className="preview-illustration"
            />

            <svg viewBox="0 0 320 115" width="100%" height="115" role="img" aria-label="Live route arc">
              <path
                d="M 48 68 Q 160 10 272 68"
                fill="none"
                stroke="#355594"
                strokeWidth="3"
                strokeDasharray="7 6"
              />
              <circle cx="48" cy="68" r="7" fill="#243e8b" />
              <text x="48" y="96" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#334155">
                {selectedHub ? `${selectedHub.city} Hub` : 'Origin Hub'}
              </text>

              <circle cx="272" cy="68" r="7" fill="#5aa8d6" />
              <text x="272" y="96" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#334155">
                {destinationCity.trim() || 'Destination'}
              </text>
            </svg>

            <div className="preview-metrics">
              <div>
                <div className="metric-label">Parcel Weight</div>
                <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>
                  {validWeight.toFixed(1)} kg
                </div>
              </div>
              <div>
                <div className="metric-label">Server-Verified Fee</div>
                <div style={{ fontSize: '1.25rem', fontWeight: 700, color: '#243e8b' }}>
                  ₹{estimatedCharge}
                </div>
              </div>
            </div>
          </aside>
        </div>
      </main>

      <footer className="app-footer">
        <span>SwiftParcel Courier System · Protected Route /book</span>
        <span className="mono">POST /api/v1/parcels</span>
      </footer>
    </>
  );
};

export default BookParcelPage;
