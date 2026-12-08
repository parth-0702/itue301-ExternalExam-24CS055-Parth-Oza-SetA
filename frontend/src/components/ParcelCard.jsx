import React from 'react';

const statusColors = {
  booked: 'blue',
  'in-transit': 'orange',
  'out-for-delivery': 'purple',
  delivered: 'green',
  cancelled: 'grey'
};

export default function ParcelCard({ trackingId, destinationCity, weightKg, serviceType, status, charge, onCancel }) {
  return (
    <article className="parcel">
      <div className="parcel-heading">
        <h2>{destinationCity}</h2>
        <span className={'pill ' + statusColors[status]}>{status}</span>
      </div>
      <p className="tracking">Tracking ID <strong>{trackingId}</strong></p>
      <div className="parcel-footer">
        <span>{weightKg} kg · {serviceType} · ₹{charge}</span>
        {serviceType === 'express' && <span className="pill express">EXPRESS</span>}
        {status === 'booked' && (
          <button className="secondary" onClick={function () { onCancel(trackingId); }}>Cancel</button>
        )}
      </div>
    </article>
  );
}
