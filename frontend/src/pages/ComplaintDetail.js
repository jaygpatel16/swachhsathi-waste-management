import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api';
import { StatusBadge, PriorityBadge, CategoryLabel, formatDate, LoadingSpinner } from '../components/Common';
import { useAuth } from '../context/AuthContext';

export default function ComplaintDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [newStatus, setNewStatus] = useState('');
  const [note, setNote] = useState('');
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    api.get(`/grievances/${id}`).then(r => { setComplaint(r.data.grievance); }).catch(() => navigate(-1)).finally(() => setLoading(false));
  }, [id, navigate]);

  const handleStatusUpdate = async () => {
    if (!newStatus) return;
    setUpdating(true);
    try {
      const r = await api.patch(`/grievances/${id}/status`, { status: newStatus, note });
      setComplaint(r.data.grievance);
      setNewStatus(''); setNote('');
    } catch { } finally { setUpdating(false); }
  };

  if (loading) return <LoadingSpinner />;
  if (!complaint) return null;

  const stepOrder = ['submitted', 'assigned', 'in_progress', 'resolved'];
  const currentStep = stepOrder.indexOf(complaint.status);

  return (
    <div style={{ maxWidth: 680, margin: '0 auto' }}>
      <button className="btn btn-secondary btn-sm" onClick={() => navigate(-1)} style={{ marginBottom: 16 }}>← Back</button>
      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
          <div>
            <div style={{ fontSize: 11, color: '#9ca3af', marginBottom: 4 }}>COMPLAINT ID</div>
            <div style={{ fontSize: 20, fontWeight: 700, color: '#16a34a' }}>#{complaint.grievanceId}</div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'flex-end' }}>
            <StatusBadge status={complaint.status} />
            <PriorityBadge priority={complaint.priority} />
          </div>
        </div>

        {/* Progress stepper */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 0, marginBottom: 20 }}>
          {stepOrder.map((s, i) => (
            <React.Fragment key={s}>
              <div style={{ textAlign: 'center', flex: 1 }}>
                <div style={{ width: 28, height: 28, borderRadius: '50%', margin: '0 auto 4px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, background: i <= currentStep ? '#16a34a' : '#e5e7eb', color: i <= currentStep ? 'white' : '#9ca3af' }}>
                  {i < currentStep ? '✓' : i + 1}
                </div>
                <div style={{ fontSize: 10, color: i <= currentStep ? '#16a34a' : '#9ca3af', fontWeight: i === currentStep ? 700 : 400 }}>
                  {s === 'in_progress' ? 'In Progress' : s.charAt(0).toUpperCase() + s.slice(1)}
                </div>
              </div>
              {i < stepOrder.length - 1 && <div style={{ flex: 1, height: 2, background: i < currentStep ? '#16a34a' : '#e5e7eb' }} />}
            </React.Fragment>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, fontSize: 13, marginBottom: 16 }}>
          <div><span style={{ color: '#9ca3af' }}>Category</span><br /><strong><CategoryLabel category={complaint.category} /></strong></div>
          <div><span style={{ color: '#9ca3af' }}>Ward</span><br /><strong>{complaint.wardId}</strong></div>
          <div><span style={{ color: '#9ca3af' }}>Filed On</span><br /><strong>{formatDate(complaint.createdAt)}</strong></div>
          <div><span style={{ color: '#9ca3af' }}>SLA</span><br /><strong>{complaint.sla}</strong></div>
        </div>
        <div style={{ marginBottom: 12 }}><span style={{ fontSize: 12, color: '#9ca3af' }}>📍 Location</span><br /><div style={{ fontSize: 13.5, marginTop: 2 }}>{complaint.location}</div></div>
        <div style={{ background: '#f9fafb', borderRadius: 8, padding: '12px', marginBottom: 12 }}>
          <div style={{ fontSize: 12, color: '#9ca3af', marginBottom: 4 }}>Complaint Description</div>
          <div style={{ fontSize: 13.5, color: '#374151' }}>{complaint.description}</div>
        </div>
        {complaint.aiSummary && (
          <div style={{ background: '#f0fdf4', borderRadius: 8, padding: '10px 12px', fontSize: 13, color: '#374151', border: '1px solid #bbf7d0' }}>
            🤖 <strong>AI Summary:</strong> {complaint.aiSummary}
          </div>
        )}
      </div>

      {/* Status History */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-title" style={{ marginBottom: 16 }}>📅 Status History</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
          {(complaint.statusHistory || []).map((h, i) => (
            <div key={i} style={{ display: 'flex', gap: 12, paddingBottom: i < complaint.statusHistory.length - 1 ? 16 : 0 }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#16a34a', flexShrink: 0 }} />
                {i < complaint.statusHistory.length - 1 && <div style={{ width: 2, flex: 1, background: '#e5e7eb', marginTop: 4 }} />}
              </div>
              <div style={{ paddingBottom: 4 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#374151', textTransform: 'capitalize' }}>{h.status.replace(/_/g, ' ')}</div>
                <div style={{ fontSize: 12, color: '#6b7280' }}>{h.note}</div>
                <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 2 }}>{formatDate(h.timestamp)}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Officer Update Panel */}
      {(user?.role === 'officer' || user?.role === 'admin') && complaint.status !== 'resolved' && (
        <div className="card">
          <div className="card-title" style={{ marginBottom: 14 }}>⚡ Update Status</div>
          <div className="form-group">
            <label className="form-label">New Status</label>
            <select className="form-select" value={newStatus} onChange={e => setNewStatus(e.target.value)}>
              <option value="">Select status…</option>
              {['assigned', 'in_progress', 'resolved', 'rejected', 'escalated'].map(s => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Update Note</label>
            <textarea className="form-textarea" rows={3} placeholder="Add a note about this status change…" value={note} onChange={e => setNote(e.target.value)} />
          </div>
          <button className="btn btn-primary" onClick={handleStatusUpdate} disabled={!newStatus || updating}>
            {updating ? 'Updating…' : 'Update Status'}
          </button>
        </div>
      )}
    </div>
  );
}
