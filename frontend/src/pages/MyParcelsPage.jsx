import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ParcelCard from '../components/ParcelCard';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

const STATUS_OPTIONS = [
  'All',
  'booked',
  'in-transit',
  'out-for-delivery',
  'delivered',
  'cancelled',
];

const MyParcelsPage = () => {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const fetchParcels = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${API_URL}/parcels/my`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      if (!res.ok) {
        throw new Error('Failed to fetch parcels');
      }

      const data = await res.json();
      setParcels(data.parcels || []);
    } catch {
      setError('Unable to load your parcels. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [token, logout, navigate]);

  useEffect(() => {
    fetchParcels();
  }, [fetchParcels]);

  const handleCancel = async (trackingId) => {
    const target = parcels.find((p) => p.trackingId === trackingId);
    if (!target) return;

    try {
      const res = await fetch(`${API_URL}/parcels/${target._id}/cancel`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Unable to cancel parcel');
      }

      // Update cancelled parcel in state directly from response without full re-fetch
      setParcels((prev) =>
        prev.map((item) => (item._id === target._id ? data.parcel : item))
      );
    } catch (err) {
      setError(err.message);
    }
  };

  // Client-side filtering derived at render time; full array stays in state
  const filteredParcels =
    statusFilter === 'All'
      ? parcels
      : parcels.filter((parcel) => parcel.status === statusFilter);

  const totalCount = parcels.length;
  const activeCount = parcels.filter(
    (p) => p.status !== 'delivered' && p.status !== 'cancelled'
  ).length;
  const deliveredCount = parcels.filter((p) => p.status === 'delivered').length;

  return (
    <>
      <main className="main-container">
        <div className="page-top">
          <div>
            <h1 className="serif-title">My Parcels</h1>
            <p className="page-subtitle">
              Live shipments fetched from GET /api/v1/parcels/my · Filter or cancel booked parcels in place.
            </p>
          </div>

          <div className="filter-controls">
            <label htmlFor="statusFilter" style={{ fontSize: '0.84rem', fontWeight: 600 }}>
              Status:
            </label>
            <select
              id="statusFilter"
              className="form-select"
              style={{ width: 'auto', borderRadius: '9999px', padding: '0.42rem 1rem' }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              {STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
            <button
              type="button"
              className="refresh-btn"
              onClick={fetchParcels}
              title="Refresh parcels"
              aria-label="Refresh parcels"
            >
              ↻
            </button>
          </div>
        </div>

        <section className="summary-banner">
          <div className="summary-left">
            <img
              src="/images/scooter-delivery.svg"
              alt="Courier scooter delivery"
              className="banner-thumb"
            />
            <div className="stat-row">
              <div className="stat-box">
                <div className="stat-label">Total</div>
                <div className="stat-num">{totalCount}</div>
              </div>
              <div className="stat-box">
                <div className="stat-label">Active</div>
                <div className="stat-num">{activeCount}</div>
              </div>
              <div className="stat-box">
                <div className="stat-label">Delivered</div>
                <div className="stat-num">{deliveredCount}</div>
              </div>
            </div>
          </div>

          <Link to="/book" className="btn-navy-pill">
            ＋ Book Another
          </Link>
        </section>

        {loading && <div className="loading-state">Loading your parcels...</div>}

        {!loading && error && <div className="alert alert-error">{error}</div>}

        {!loading && !error && filteredParcels.length === 0 && (
          <div className="card-glass">No parcels found for the selected filter.</div>
        )}

        {!loading && filteredParcels.length > 0 && (
          <div className="parcel-grid">
            {filteredParcels.map((parcel) => (
              <ParcelCard
                key={parcel._id || parcel.trackingId}
                trackingId={parcel.trackingId}
                destinationCity={parcel.destinationCity}
                weightKg={parcel.weightKg}
                serviceType={parcel.serviceType}
                status={parcel.status}
                charge={parcel.charge}
                onCancel={handleCancel}
              />
            ))}
          </div>
        )}
      </main>

      <footer className="app-footer">
        <span>SwiftParcel Courier System · Client-Side Filter &amp; In-State Cancel</span>
        <span className="mono">GET /api/v1/parcels/my</span>
      </footer>
    </>
  );
};

export default MyParcelsPage;
