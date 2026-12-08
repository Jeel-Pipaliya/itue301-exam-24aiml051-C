import React from 'react';

const STATUS_COLOR_MAP = {
  booked: {
    backgroundColor: '#dbeafe',
    color: '#1d4ed8',
    borderColor: '#bfdbfe',
  },
  'in-transit': {
    backgroundColor: '#ffedd5',
    color: '#c2410c',
    borderColor: '#fed7aa',
  },
  'out-for-delivery': {
    backgroundColor: '#f3e8ff',
    color: '#7e22ce',
    borderColor: '#e9d5ff',
  },
  delivered: {
    backgroundColor: '#bbf7d0',
    color: '#15803d',
    borderColor: '#86efac',
  },
  cancelled: {
    backgroundColor: '#f1f5f9',
    color: '#475569',
    borderColor: '#cbd5e1',
  },
};

const STEP_INDEX = {
  booked: 1,
  'in-transit': 2,
  'out-for-delivery': 3,
  delivered: 4,
};

const ParcelCard = ({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) => {
  const badgeStyle = STATUS_COLOR_MAP[status] || STATUS_COLOR_MAP.cancelled;
  const filledSteps = STEP_INDEX[status] || 0;

  return (
    <article className="parcel-card">
      <div className="parcel-top">
        <div>
          <div className="mono" style={{ fontSize: '0.78rem', color: '#526071' }}>
            {trackingId}
          </div>
          <div className="parcel-city">{destinationCity}</div>
        </div>

        <span className="status-pill" style={badgeStyle}>
          {status}
        </span>
      </div>

      <div className="parcel-metrics">
        <div>
          <div className="metric-label">Weight</div>
          <div className="metric-value">{Number(weightKg).toFixed(1)} kg</div>
        </div>
        <div>
          <div className="metric-label">Service</div>
          <div className="metric-value">
            {serviceType === 'express' ? (
              <span className="express-pill">EXPRESS</span>
            ) : (
              <span>{serviceType}</span>
            )}
          </div>
        </div>
        <div>
          <div className="metric-label">Charge</div>
          <div className="metric-value">₹{charge}</div>
        </div>
      </div>

      <div className="parcel-bottom">
        <div className="progress-bars" aria-label={`Status progress: ${status}`}>
          {[1, 2, 3, 4].map((step) => (
            <span
              key={step}
              className={`progress-seg ${
                status === 'cancelled'
                  ? 'cancelled'
                  : step <= filledSteps
                  ? 'filled'
                  : ''
              }`}
            />
          ))}
        </div>

        {status === 'booked' && onCancel ? (
          <button
            type="button"
            className="btn-cancel-pill"
            onClick={() => onCancel(trackingId)}
          >
            Cancel
          </button>
        ) : (
          <span className="locked-label">
            {status === 'cancelled' ? 'Cancelled' : 'Locked'}
          </span>
        )}
      </div>
    </article>
  );
};

export default ParcelCard;
