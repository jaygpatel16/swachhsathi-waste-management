import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api';

export default function LoginPage() {
  const { login, getDemoAccounts } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [demoAccounts, setDemoAccounts] = useState([]);

  useEffect(() => {
    getDemoAccounts().then(setDemoAccounts).catch(() => {});
  }, [getDemoAccounts]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const quickLogin = (acct) => {
    setEmail(acct.email);
    setPassword(acct.password);
  };

  const roleColor = { citizen: '#16a34a', officer: '#2563eb', admin: '#7c3aed', worker: '#d97706' };

  return (
    <div className="auth-page">
      <div style={{ maxWidth: 860, width: '100%' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
          {/* Login Card */}
          <div className="auth-card">
            <div className="auth-logo">
              <div style={{ fontSize: 36, marginBottom: 8 }}>♻️</div>
              <h1>SwachhSathi</h1>
              <p>Smart Municipal Waste Management</p>
              <p style={{ fontSize: 11, color: '#9ca3af', marginTop: 2 }}>Gujarat Municipal Corporation</p>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input className="form-input" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Enter your email" required />
              </div>
              <div className="form-group">
                <label className="form-label">Password</label>
                <input className="form-input" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter your password" required />
              </div>
              {error && <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 6, padding: '8px 12px', fontSize: 13, color: '#b91c1c', marginBottom: 12 }}>{error}</div>}
              <button className="btn btn-primary" type="submit" disabled={loading} style={{ width: '100%', justifyContent: 'center', padding: '10px' }}>
                {loading ? 'Signing in…' : 'Sign In'}
              </button>
            </form>
            <p style={{ textAlign: 'center', marginTop: 16, fontSize: 12, color: '#9ca3af' }}>
              Powered by IBM Granite AI & IBM Cloud
            </p>
          </div>

          {/* Demo Accounts */}
          <div className="auth-card" style={{ padding: 24 }}>
            <h3 style={{ fontSize: 14, fontWeight: 700, color: '#374151', marginBottom: 12 }}>🎯 Demo Accounts</h3>
            <p style={{ fontSize: 12, color: '#6b7280', marginBottom: 14 }}>Click any account to auto-fill credentials</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {demoAccounts.map((acct, i) => (
                <button key={i} onClick={() => quickLogin(acct)} style={{
                  display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px',
                  background: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: 8,
                  cursor: 'pointer', textAlign: 'left', transition: 'all .15s',
                  fontFamily: 'inherit',
                }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = '#16a34a'}
                  onMouseLeave={e => e.currentTarget.style.borderColor = '#e5e7eb'}
                >
                  <div style={{ width: 32, height: 32, borderRadius: '50%', background: roleColor[acct.role] || '#6b7280', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, flexShrink: 0 }}>
                    {acct.name[0]}
                  </div>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: '#374151' }}>{acct.name}</div>
                    <div style={{ fontSize: 11, color: '#9ca3af' }}>{acct.email}</div>
                  </div>
                  <span className="badge" style={{ marginLeft: 'auto', background: roleColor[acct.role] + '20', color: roleColor[acct.role], fontSize: 10 }}>
                    {acct.role}
                  </span>
                </button>
              ))}
            </div>
            <div style={{ marginTop: 16, padding: '10px 12px', background: '#eff6ff', borderRadius: 8, fontSize: 12, color: '#2563eb' }}>
              💡 All passwords are shown on the account cards above for demo purposes.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
