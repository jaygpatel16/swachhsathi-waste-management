import React, { createContext, useContext, useState, useCallback } from 'react';
import api from '../api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('swachhsathi_user');
      return stored ? JSON.parse(stored) : null;
    } catch { return null; }
  });

  const login = useCallback(async (email, password) => {
    const resp = await api.post('/auth/login', { email, password });
    const { token, user: userData } = resp.data;
    localStorage.setItem('swachhsathi_token', token);
    localStorage.setItem('swachhsathi_user', JSON.stringify(userData));
    setUser(userData);
    return userData;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('swachhsathi_token');
    localStorage.removeItem('swachhsathi_user');
    setUser(null);
  }, []);

  const getDemoAccounts = useCallback(async () => {
    const resp = await api.get('/auth/demo-accounts');
    return resp.data.accounts;
  }, []);

  return (
    <AuthContext.Provider value={{ user, login, logout, getDemoAccounts }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
