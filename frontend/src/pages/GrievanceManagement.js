import React, { useState, useEffect } from 'react';
import api from '../api';
import { StatusBadge, PriorityBadge, CategoryLabel, timeAgo, LoadingSpinner, EmptyState } from '../components/Common';

const STATUS_OPTIONS = ['all', 'submitted', 'assigned', 'in_progress', 'escalated', 'resolved'];

export default function GrievanceManagement() {
  const [grievances, setGrievances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [selected, setSelected] = useState(null);
  const [newStatus, setNewStatus] = useState('');
  const [note, setNote] = useState('');
  const [updating, setUpdating] = useState(false);

  const load = () => {
    api.get('/grievances').then(r => setGrievances(r.data.grievances || [])).catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(load, []);

  const filtered = filter === 'all' ? grievances : grievances.filter(g => g.status === filter);

  const handleUpdate = async () => {
    if (!selected || !newStatus) return;
    setUpdating(true);
    try {
      const r = await api.patch(`/grievances/${selected.grievanceId}/status`, { status: newStatus, note });
      setGrievances(prev => prev.map(g => g.grievanceId === selected.grievanceId ? r.data.grievance : g));
      setSelected(r.data.grievance);
      setNewStatus(''); setNote('');
    } catch { } finally { setUpdating(false); }
  };

  const counts = {};
  STATUS_OPTIONS.forEach(s => { counts[s] = s === 'all' ? grievances.length : grievances.filter(g => g.status === s).length; });

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <div className="page-header">
        <h1>📁 Grievance Management</h1>
        <p>Review, route, and resolve citizen complaints</p>
      </div>

      <div className="tabs">
        {STATUS_OPTIONS.map(s => (
          <div key={s} className={`tab${filter === s ? ' active' : ''}`} onClick={() => setFilter(s)}>
            {s === 'all' ? 'All' : s === 'in_progress' ? 'In Progress' : s.charAt(0).toUpperCase() + s.slice(1)}
            {' '}<span style={{ fontSize: 11, background: '#e5e7eb', borderRadius: 99, padding: '1px 6px', marginLeft: 4 }}>{counts[s]}</span>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: selected ? '1fr 360px' : '1fr', gap: 20 }}>
        {/* List */}
        <div>
          {filtered.length === 0 ? (
            <EmptyState title="No grievances" icon="📭" />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {filtered.map(g => (
                <div key={g.grievanceId} className="card" style={{ padding: '14px 18px', cursor: 'pointer', borderColor: selected?.grievanceId === g.grievanceId ? '#16a34a' : '#e5e7eb' }} onClick={() => setSelected(g)}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 5 }}>
                        <span style={{ fontSize: 13, fontWeight: 700, color: '#374151' }}>#{g.grievanceId}</span>
                        {g.escalated && <span style={{ fontSize: 10, background: '#fdf4ff', color: '#7e22ce', padding: '1px 6px', borderRadius: 99, fontWeight: 700 }}>ESCALATED</span>}
                        <StatusBadge status={g.status} />
                      </div>
                      <div style={{ fontSize: 13.5, fontWeight: 500, color: '#374151', marginBottom: 4 }}><CategoryLabel category={g.category} /></div>
                      <div style={{ fontSize: 12.5, color: '#6b7280', marginBottom: 4 }}>{g.aiSummary || g.description?.slice(0, 80)}</div>
                      <div style={{ display: 'flex', gap: 12, fontSize: 11.5, color: '#9ca3af' }}>
                        <span>👤 {g.citizenName}</span>
                        <span>🏘️ {g.wardId}</span>
                        <span>🕐 {timeAgo(g.createdAt)}</span>
                      </div>
                    </div>
                    <PriorityBadge priority={g.priority} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Detail panel */}
        {selected && (
          <div className="card" style={{ height: 'fit-content', position: 'sticky', top: 80 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
              <div style={{ fontSize: 14, fontWeight: 700 }}>#{selected.grievanceId}</div>
              <button onClick={() => setSelected(null)} style={{ background: 'none', border: 'none', fontSize: 18, cursor: 'pointer', color: '#9ca3af' }}>×</button>
            </div>

            <div style={{ display: 'flex', gap: 8, marginBottom: 14, flexWrap: 'wrap' }}>
              <StatusBadge status={selected.status} />
              <PriorityBadge priority={selected.priority} />
            </div>

            <div style={{ fontSize: 13, marginBottom: 12 }}>
              <div style={{ fontWeight: 600, marginBottom: 4 }}><CategoryLabel category={selected.category} /></div>
              <div style={{ color: '#6b7280', marginBottom: 8 }}>{selected.description}</div>
              <div style={{ fontSize: 12, color: '#9ca3af' }}>📍 {selected.location}</div>
              <div style={{ fontSize: 12, color: '#9ca3af' }}>👤 {selected.citizenName} • {selected.wardId}</div>
            </div>

            {selected.aiSummary && (
              <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 8, padding: '9px 12px', fontSize: 12.5, marginBottom: 14 }}>
                🤖 <strong>AI:</strong> {selected.aiSummary}
              </div>
            )}

            <div style={{ borderTop: '1px solid #f3f4f6', paddingTop: 14 }}>
              <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 10 }}>Update Status</div>
              <div className="form-group">
                <select className="form-select" value={newStatus} onChange={e => setNewStatus(e.target.value)}>
                  <option value="">Select status…</option>
                  {['assigned', 'in_progress', 'resolved', 'rejected', 'escalated'].map(s => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
                </select>
              </div>
              <div className="form-group">
                <textarea className="form-textarea" rows={2} placeholder="Add a note…" value={note} onChange={e => setNote(e.target.value)} />
              </div>
              <button className="btn btn-primary btn-sm" onClick={handleUpdate} disabled={!newStatus || updating} style={{ width: '100%', justifyContent: 'center' }}>
                {updating ? 'Updating…' : 'Update'}
              </button>
            </div>

            {/* Status history */}
            {selected.statusHistory?.length > 0 && (
              <div style={{ borderTop: '1px solid #f3f4f6', paddingTop: 12, marginTop: 12 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 8 }}>History</div>
                {selected.statusHistory.map((h, i) => (
                  <div key={i} style={{ fontSize: 12, marginBottom: 6, paddingLeft: 8, borderLeft: '2px solid #e5e7eb' }}>
                    <span style={{ fontWeight: 600, textTransform: 'capitalize' }}>{h.status.replace(/_/g, ' ')}</span>
                    <span style={{ color: '#9ca3af', marginLeft: 6 }}>{timeAgo(h.timestamp)}</span>
                    <div style={{ color: '#6b7280' }}>{h.note}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
