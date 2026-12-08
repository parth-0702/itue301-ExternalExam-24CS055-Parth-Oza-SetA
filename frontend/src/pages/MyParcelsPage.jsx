import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../AuthContext';
import ParcelCard from '../components/ParcelCard';

const statuses = ['All', 'booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'];

export default function MyParcelsPage() {
  const { token, logout } = useAuth();
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelError, setCancelError] = useState('');
  const [filter, setFilter] = useState('All');

  useEffect(function () {
    const controller = new AbortController();
    async function loadParcels() {
      setLoading(true);
      setError('');
      try {
        const list = await api('/parcels/my', { token, signal: controller.signal });
        setParcels(list);
      } catch (error) {
        if (controller.signal.aborted) return;
        if (error.status === 401) return logout();
        setError('Unable to load your parcels. Please try again.');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    loadParcels();
    return function () { controller.abort(); };
  }, [token, logout]);

  async function cancelParcel(trackingId) {
    setCancelError('');
    try {
      const updated = await api('/parcels/' + trackingId + '/cancel', { method: 'PATCH', token });
      setParcels(function (current) {
        return current.map(parcel => parcel.trackingId === trackingId ? updated : parcel);
      });
    } catch (error) {
      if (error.status === 401) return logout();
      setCancelError(error.message);
    }
  }

  const visibleParcels = parcels.filter(parcel => filter === 'All' || parcel.status === filter);

  return (
    <section>
      <div className="page-heading">
        <h1>My parcels</h1>
        <Link className="action-link" to="/book">Book a parcel</Link>
      </div>
      <label className="filter">Filter by status
        <select value={filter} onChange={e => setFilter(e.target.value)}>
          {statuses.map(status => <option key={status}>{status}</option>)}
        </select>
      </label>
      {loading && <p role="status">Loading your parcels…</p>}
      {error && <p className="error" role="alert">{error}</p>}
      {cancelError && <p className="error" role="alert">{cancelError}</p>}
      {!loading && !error && visibleParcels.length === 0 && <p>No parcels to show.</p>}
      <div className="parcel-list">
        {visibleParcels.map(parcel => (
          <ParcelCard key={parcel.trackingId} {...parcel} onCancel={cancelParcel} />
        ))}
      </div>
    </section>
  );
}
