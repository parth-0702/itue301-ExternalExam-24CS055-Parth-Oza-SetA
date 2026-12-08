import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../AuthContext';

export default function NavBar() {
  const { token, role, logout } = useAuth();

  return (
    <header>
      <nav>
        <Link className="brand" to="/">SwiftParcel</Link>
        <div className="nav-links">
          {role === 'customer' && <Link to="/book">Book a parcel</Link>}
          {role === 'customer' && <Link to="/my-parcels">My parcels</Link>}
          {role === 'agent' && <Link to="/agent">Agent panel</Link>}
          {token && <button className="secondary" onClick={logout}>Log out</button>}
        </div>
      </nav>
    </header>
  );
}
