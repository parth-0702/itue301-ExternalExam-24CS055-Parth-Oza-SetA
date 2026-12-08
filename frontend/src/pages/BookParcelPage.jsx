import React, { useEffect, useState } from 'react';
import { useAuth } from '../AuthContext';
import { api } from '../api';

export default function BookParcelPage() {
  const { token, logout } = useAuth();
  const [hubs, setHubs] = useState([]);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weight, setWeight] = useState('');
  const [serviceType, setServiceType] = useState('standard');
  const [trackingId, setTrackingId] = useState('');
  const [hubError, setHubError] = useState('');
  const [error, setError] = useState('');
  const [loadingHubs, setLoadingHubs] = useState(true);
  const [saving, setSaving] = useState(false);

  const weightKg = Number(weight);
  const multiplier = serviceType === 'express' ? 1.5 : 1;
  const estimate = weightKg >= 0.1 && weightKg <= 30 ? Math.round((50 + 20 * weightKg) * multiplier) : '—';

  useEffect(function () {
    const controller = new AbortController();
    async function loadHubs() {
      try {
        const list = await api('/hubs', { signal: controller.signal });
        setHubs(list);
      } catch {
        if (!controller.signal.aborted) setHubError('Unable to load hubs. Refresh and try again.');
      } finally {
        if (!controller.signal.aborted) setLoadingHubs(false);
      }
    }
    loadHubs();
    return function () { controller.abort(); };
  }, []);

  async function submit(event) {
    event.preventDefault();
    setTrackingId('');
    setError('');
    setSaving(true);
    try {
      const body = { originHubId, destinationCity, weightKg, serviceType };
      const parcel = await api('/parcels', { method: 'POST', token, body });
      setTrackingId(parcel.trackingId);
      setDestinationCity('');
      setWeight('');
    } catch (error) {
      if (error.status === 401) return logout();
      setError(error.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="form-panel">
      <h1>Book a parcel</h1>
      <form onSubmit={submit}>
        <label>Origin hub
          <select required value={originHubId} onChange={e => setOriginHubId(e.target.value)}>
            <option value="">{loadingHubs ? 'Loading hubs…' : 'Choose a hub'}</option>
            {hubs.map(hub => (
              <option key={hub._id} value={hub._id} disabled={!hub.isOperational}>
                {hub.name}{hub.isOperational ? '' : ' (closed)'}
              </option>
            ))}
          </select>
        </label>
        <label>Destination city<input required value={destinationCity} onChange={e => setDestinationCity(e.target.value)} /></label>
        <label>Weight (kg)<input type="number" required min="0.1" max="30" step="any" value={weight} onChange={e => setWeight(e.target.value)} /></label>
        <label>Service type
          <select value={serviceType} onChange={e => setServiceType(e.target.value)}>
            <option value="standard">Standard</option>
            <option value="express">Express</option>
          </select>
        </label>
        <p className="estimate">Estimated charge: ₹{estimate}</p>
        {hubError && <p className="error" role="alert">{hubError}</p>}
        {error && <p className="error" role="alert">{error}</p>}
        <button disabled={saving || loadingHubs || Boolean(hubError)}>{saving ? 'Booking…' : 'Book parcel'}</button>
      </form>
      {trackingId && <p className="success tracking" role="status">Parcel booked. Tracking ID <strong>{trackingId}</strong></p>}
    </section>
  );
}
