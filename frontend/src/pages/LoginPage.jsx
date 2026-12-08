import React, { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { api } from '../api';

export default function LoginPage() {
  const { token, role, login } = useAuth();
  const [registering, setRegistering] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (token && role === 'agent') return <Navigate to="/agent" replace />;
  if (token && role === 'customer') return <Navigate to="/my-parcels" replace />;

  async function submit(event) {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (registering) {
        await api('/auth/register', { method: 'POST', body: { name, email, password, phone } });
        setRegistering(false);
      }
      const data = await api('/auth/login', { method: 'POST', body: { email, password } });
      login(data);
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }

  function toggleForm() {
    setRegistering(!registering);
    setError('');
  }

  return (
    <section className="form-panel">
      <h1>{registering ? 'Create an account' : 'Log in'}</h1>
      <form onSubmit={submit}>
        {registering && <label>Name<input required value={name} onChange={e => setName(e.target.value)} /></label>}
        <label>Email<input required type="email" value={email} onChange={e => setEmail(e.target.value)} /></label>
        <label>Password<input required type="password" value={password} onChange={e => setPassword(e.target.value)} /></label>
        {registering && <label>Phone<input type="tel" value={phone} onChange={e => setPhone(e.target.value)} /></label>}
        {error && <p className="error" role="alert">{error}</p>}
        <button disabled={busy}>{busy ? 'Please wait…' : registering ? 'Create account' : 'Log in'}</button>
      </form>
      <button type="button" className="text-button" onClick={toggleForm} disabled={busy}>
        {registering ? 'Back to log in' : 'Create a customer account'}
      </button>
    </section>
  );
}
