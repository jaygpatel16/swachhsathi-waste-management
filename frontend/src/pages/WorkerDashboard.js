import React, { useState, useEffect } from 'react';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { LoadingSpinner } from '../components/Common';

export default function WorkerDashboard() {
  const { user } = useAuth();
  const [route, setRoute] = useState(null);
  const [collections, setCollections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [completing, setCompleting] = useState(null);

  const vehicleId = 'VH01'; // In production, get from user profile

  useEffect(() => {
    Promise.all([
      api.get(`/routes/${vehicleId}`).catch(() => ({ data: { route: null } })),
      api.get('/analytics/collections?status=pending').catch(() => ({ data: { collections: [] } })),
    ]).then(([rRes, cRes]) => {
      setRoute(rRes.data.route);
      setCollections(cRes.data.collections || []);
    }).finally(() => setLoading(false));
  }, []);

  const handleOptimize = async () => {
    const r = await api.post(`/routes/optimize/${vehicleId}`);
    setRoute(r.data.route);
  };

  const handleComplete = async (collectionId) => {
    setCompleting(collectionId);
    try {
      await api.patch(`/routes/collection/${collectionId}/complete`, { vehicleId, wetWaste: 1.2, dryWaste: 0.8, hazardousWaste: 0 });
      setCollections(prev => prev.filter(c => c.collectionId !== collectionId));
    } catch { } finally { setCompleting(null); }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <div className="page-header">
        <h1>👷 My Tasks</h1>
        <p>Collection tasks for today</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
        <div className="card">
          <div style={{ fontSize: 12, color: '#9ca3af', marginBottom: 4 }}>Vehicle</div>
          <div style={{ fontSize: 18, fontWeight: 700 }}>{vehicleId}</div>
        </div>
        <div className="card">
          <div style={{ fontSize: 12, color: '#9ca3af', marginBottom: 4 }}>Pending Collections</div>
          <div style={{ fontSize: 18, fontWeight: 700, color: collections.length > 0 ? '#d97706' : '#16a34a' }}>{collections.length}</div>
        </div>
      </div>

      {/* Route */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14 }}>
          <div className="card-title">Today's Route</div>
          <button className="btn btn-sm btn-primary" onClick={handleOptimize}>🤖 Re-optimize</button>
        </div>
        {route ? (
          <>
            <div style={{ background: '#f0fdf4', borderRadius: 8, padding: '10px 14px', fontSize: 13, marginBottom: 12, color: '#374151' }}>
              🤖 {route.aiRationale}
            </div>
            {route.stops?.map((stop, i) => (
              <div key={stop.stopId} style={{ padding: '12px', borderRadius: 10, border: '1px solid #e5e7eb', marginBottom: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                  <div style={{ width: 28, height: 28, borderRadius: '50%', background: stop.priority === 'critical' ? '#ef4444' : stop.priority === 'high' ? '#f59e0b' : '#22c55e', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700 }}>{stop.stopId}</div>
                  <div>
                    <div style={{ fontSize: 13.5, fontWeight: 600 }}>{stop.address}</div>
                    <div style={{ fontSize: 12, color: '#9ca3af' }}>🕐 {stop.estimatedTime} • {stop.collectionType}</div>
                    {stop.missedDays > 0 && <div style={{ fontSize: 12, color: '#ef4444' }}>⚠ {stop.missedDays} days missed</div>}
                  </div>
                </div>
                <span className={`badge ${stop.priority === 'critical' ? 'badge-red' : stop.priority === 'high' ? 'badge-amber' : 'badge-green'}`}>{stop.priority}</span>
              </div>
            ))}
          </>
        ) : (
          <div style={{ textAlign: 'center', padding: 32, color: '#9ca3af' }}>
            No route assigned. Click Re-optimize to generate one.
          </div>
        )}
      </div>

      {/* Pending Collections */}
      {collections.length > 0 && (
        <div className="card">
          <div className="card-title" style={{ marginBottom: 14 }}>Pending Collections</div>
          {collections.map(c => (
            <div key={c.collectionId} style={{ padding: '12px', borderRadius: 10, border: '1px solid #e5e7eb', marginBottom: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: 13.5, fontWeight: 600 }}>{c.address}</div>
                <div style={{ fontSize: 12, color: '#9ca3af' }}>Ward: {c.wardId} {c.missedCount > 0 && `• ${c.missedCount} days missed`}</div>
              </div>
              <button className="btn btn-sm btn-primary" onClick={() => handleComplete(c.collectionId)} disabled={completing === c.collectionId}>
                {completing === c.collectionId ? '…' : '✓ Done'}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
