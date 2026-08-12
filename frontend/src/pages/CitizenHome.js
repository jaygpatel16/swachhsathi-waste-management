import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import { StatusBadge, CategoryLabel, timeAgo, LoadingSpinner, StatCard } from '../components/Common';

export default function CitizenHome() {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [nudge, setNudge] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/grievances'),
      api.get('/notifications'),
      api.get('/segregation/nudge'),
    ]).then(([cRes, nRes, nudgeRes]) => {
      setComplaints(cRes.data.grievances?.slice(0, 3) || []);
      setNotifications(nRes.data.notifications?.slice(0, 4) || []);
      setNudge(nudgeRes.data.nudge || '');
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  const notifIcon = { info: 'ℹ️', warning: '⚠️', success: '✅', urgent: '🚨' };

  return (
    <div>
      {/* Welcome Banner */}
      <div style={{ background: 'linear-gradient(135deg, #16a34a, #15803d)', borderRadius: 16, padding: '24px 28px', marginBottom: 24, color: 'white' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 4 }}>
              Jai Gujarat! 🙏 {user?.name?.split(' ')[0]}
            </h2>
            <p style={{ opacity: .85, fontSize: 13.5 }}>
              Ward: {user?.wardId} • Keeping Gujarat Clean Together
            </p>
          </div>
          <div style={{ fontSize: 36 }}>♻️</div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginTop: 20 }}>
          <div style={{ background: 'rgba(255,255,255,.15)', borderRadius: 10, padding: '10px 14px' }}>
            <div style={{ fontSize: 11, opacity: .8 }}>Today's Collection</div>
            <div style={{ fontSize: 16, fontWeight: 700 }}>7:30 – 10:00 AM</div>
          </div>
          <div style={{ background: 'rgba(255,255,255,.15)', borderRadius: 10, padding: '10px 14px' }}>
            <div style={{ fontSize: 11, opacity: .8 }}>My Complaints</div>
            <div style={{ fontSize: 16, fontWeight: 700 }}>{complaints.length} Active</div>
          </div>
          <div style={{ background: 'rgba(255,255,255,.15)', borderRadius: 10, padding: '10px 14px' }}>
            <div style={{ fontSize: 11, opacity: .8 }}>Seg. Score</div>
            <div style={{ fontSize: 16, fontWeight: 700 }}>
              {user?.segregationScore || 50}/100
            </div>
          </div>
        </div>
      </div>

      {/* AI Nudge */}
      {nudge && (
        <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 12, padding: '14px 18px', marginBottom: 24, display: 'flex', gap: 12, alignItems: 'flex-start' }}>
          <span style={{ fontSize: 24, flexShrink: 0 }}>🤖</span>
          <div>
            <div style={{ fontSize: 12, fontWeight: 600, color: '#16a34a', marginBottom: 3 }}>AI Segregation Reminder</div>
            <div style={{ fontSize: 13.5, color: '#374151' }}>{nudge}</div>
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12, marginBottom: 24 }}>
        <Link to="/report" style={{ textDecoration: 'none' }}>
          <div className="card" style={{ textAlign: 'center', padding: '20px', cursor: 'pointer', transition: 'all .15s', border: '1.5px solid #e5e7eb' }}
            onMouseEnter={e => e.currentTarget.style.borderColor = '#16a34a'}
            onMouseLeave={e => e.currentTarget.style.borderColor = '#e5e7eb'}
          >
            <div style={{ fontSize: 32, marginBottom: 8 }}>📞</div>
            <div style={{ fontWeight: 600, fontSize: 14, color: '#374151' }}>Report Problem</div>
            <div style={{ fontSize: 12, color: '#9ca3af', marginTop: 4 }}>AI-powered complaint filing</div>
          </div>
        </Link>
        <Link to="/chat" style={{ textDecoration: 'none' }}>
          <div className="card" style={{ textAlign: 'center', padding: '20px', cursor: 'pointer', transition: 'all .15s', border: '1.5px solid #e5e7eb' }}
            onMouseEnter={e => e.currentTarget.style.borderColor = '#2563eb'}
            onMouseLeave={e => e.currentTarget.style.borderColor = '#e5e7eb'}
          >
            <div style={{ fontSize: 32, marginBottom: 8 }}>🤖</div>
            <div style={{ fontWeight: 600, fontSize: 14, color: '#374151' }}>AI Waste Assistant</div>
            <div style={{ fontSize: 12, color: '#9ca3af', marginTop: 4 }}>Ask in Gujarati, Hindi or English</div>
          </div>
        </Link>
        <Link to="/my-complaints" style={{ textDecoration: 'none' }}>
          <div className="card" style={{ textAlign: 'center', padding: '20px', cursor: 'pointer', transition: 'all .15s', border: '1.5px solid #e5e7eb' }}
            onMouseEnter={e => e.currentTarget.style.borderColor = '#f59e0b'}
            onMouseLeave={e => e.currentTarget.style.borderColor = '#e5e7eb'}
          >
            <div style={{ fontSize: 32, marginBottom: 8 }}>🔍</div>
            <div style={{ fontWeight: 600, fontSize: 14, color: '#374151' }}>Track Complaints</div>
            <div style={{ fontSize: 12, color: '#9ca3af', marginTop: 4 }}>View status & updates</div>
          </div>
        </Link>
        <Link to="/segregation" style={{ textDecoration: 'none' }}>
          <div className="card" style={{ textAlign: 'center', padding: '20px', cursor: 'pointer', transition: 'all .15s', border: '1.5px solid #e5e7eb' }}
            onMouseEnter={e => e.currentTarget.style.borderColor = '#7c3aed'}
            onMouseLeave={e => e.currentTarget.style.borderColor = '#e5e7eb'}
          >
            <div style={{ fontSize: 32, marginBottom: 8 }}>♻️</div>
            <div style={{ fontWeight: 600, fontSize: 14, color: '#374151' }}>Segregation Guide</div>
            <div style={{ fontSize: 12, color: '#9ca3af', marginTop: 4 }}>Learn how to segregate</div>
          </div>
        </Link>
      </div>

      {/* Recent Complaints */}
      {complaints.length > 0 && (
        <div className="card" style={{ marginBottom: 24 }}>
          <div className="card-header">
            <div>
              <div className="card-title">Recent Complaints</div>
              <div className="card-subtitle">Your last 3 complaints</div>
            </div>
            <Link to="/my-complaints" className="btn btn-sm btn-outline">View All</Link>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {complaints.map(c => (
              <Link key={c.grievanceId} to={`/complaint/${c.grievanceId}`} style={{ textDecoration: 'none' }}>
                <div style={{ padding: '12px 14px', background: '#f9fafb', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'space-between', transition: 'all .15s', border: '1px solid #f3f4f6' }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = '#d1d5db'}
                  onMouseLeave={e => e.currentTarget.style.borderColor = '#f3f4f6'}
                >
                  <div>
                    <div style={{ fontSize: 13.5, fontWeight: 500, color: '#374151' }}><CategoryLabel category={c.category} /></div>
                    <div style={{ fontSize: 12, color: '#9ca3af', marginTop: 2 }}>#{c.grievanceId} • {timeAgo(c.createdAt)}</div>
                  </div>
                  <StatusBadge status={c.status} />
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Notifications */}
      {notifications.length > 0 && (
        <div className="card">
          <div className="card-header">
            <div className="card-title">📢 Municipal Notifications</div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {notifications.map(n => (
              <div key={n.id} style={{ padding: '10px 12px', background: '#f9fafb', borderRadius: 8, display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                <span style={{ fontSize: 16, flexShrink: 0 }}>{notifIcon[n.type] || 'ℹ️'}</span>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: '#374151' }}>{n.title}</div>
                  <div style={{ fontSize: 12.5, color: '#6b7280', marginTop: 2 }}>{n.message}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
