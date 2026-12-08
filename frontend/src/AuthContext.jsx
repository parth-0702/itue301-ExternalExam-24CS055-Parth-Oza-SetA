import React, { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);
const emptySession = { customer: null, token: null, role: null };

function readSession() {
  try {
    return JSON.parse(sessionStorage.getItem('swiftparcel')) || emptySession;
  } catch {
    return emptySession;
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readSession);

  function login(data) {
    sessionStorage.setItem('swiftparcel', JSON.stringify(data));
    setSession(data);
  }

  function logout() {
    sessionStorage.removeItem('swiftparcel');
    setSession(emptySession);
  }

  return <AuthContext.Provider value={{ ...session, login, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
