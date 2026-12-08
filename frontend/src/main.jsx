import React from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

function App() {
  return (
    <main>
      <h1>SwiftParcel</h1>
      <p>Courier booking and tracking</p>
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);
