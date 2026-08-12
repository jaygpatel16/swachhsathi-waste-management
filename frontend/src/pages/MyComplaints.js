import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { StatusBadge, CategoryLabel, PriorityBadge, timeAgo, formatDate, LoadingSpinner, EmptyState } from '../components/Common';

export default function MyComplaints() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    api.get('/grievances').then(r => setComplaints(r.data.grievances || [])).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const filtered = filter === 'all' ? complaints : complaints.filter(c => c.status === filter);

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <div className="page-header">
        <h1>My Complaints</h1>
        <p>Track the status of your submitted complaints</p>
      </div>

      {/* Filter tabs */}
      <div className="tabs">
        {['all', 'submitted', 'assigned', 'in_progress', 'resolved'].map(s => (
          <div key={s} className={`tab${filter === s ? ' active' : ''}`} onClick={() => setFilter(s)}>
            {s === 'all' ? 'All' : s === 'in_progress' ? 'In Progress' : s.charAt(0).toUpperCase() + s.slice(1)}
            {' '}
            <span style={{ fontSize: 11, background: '#e5e7eb', borderRadius: 99, padding: '1px 6px', marginLeft: 4 }}>
              {s === 'all' ? complaints.length : complaints.filter(c => c.status === s).length}
            </span>
          </div>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState title="No complaints found" subtitle={filter === 'all' ? 'You have not submitted any complaints yet.' : `No ${filter} complaints.`} icon="📭" />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {filtered.map(c => (
            <Link key={c.grievanceId} to={`/complaint/${c.grievanceId}`} style={{ textDecoration: 'none' }}>
              <div className="card" style={{ padding: '16px 20px', cursor: 'pointer', transition: 'all .15s' }}
                onMouseEnter={e => e.currentTarget.style.borderColor = '#d1d5db'}
                onMouseLeave={e => e.currentTarget.style.borderColor = '#e5e7eb'}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                      <span style={{ fontSize: 13.5, fontWeight: 600, color: '#374151' }}><CategoryLabel category={c.category} /></span>
                      {c.escalated && <span style={{ fontSize: 10, background: '#fdf4ff', color: '#7e22ce', padding: '2px 6px', borderRadius: 99, fontWeight: 700 }}>ESCALATED</span>}
                    </div>
                    <p style={{ fontSize: 13, color: '#6b7280', marginBottom: 8, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{c.description}</p>
                    <div style={{ display: 'flex', gap: 16, fontSize: 12, color: '#9ca3af' }}>
                      <span>#{c.grievanceId}</span>
                      <span>📍 {c.location?.slice(0, 30)}{c.location?.length > 30 ? '…' : ''}</span>
                      <span>🕐 {timeAgo(c.createdAt)}</span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'flex-end', flexShrink: 0 }}>
                    <StatusBadge status={c.status} />
                    <PriorityBadge priority={c.priority} />
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
