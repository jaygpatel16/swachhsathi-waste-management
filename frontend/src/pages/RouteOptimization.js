import React, { useState, useEffect } from 'react';
import api from '../api';
import { LoadingSpinner } from '../components/Common';

export default function RouteOptimization() {
  const [vehicles, setVehicles] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [optimizing, setOptimizing] = useState(null);

  const load = async () => {
    try {
      const [vRes, rRes] = await Promise.all([api.get('/analytics/vehicles'), api.get('/routes')]);
      setVehicles(vRes.data.vehicles || []);
      setRoutes(rRes.data.routes || []);
    } catch { } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleOptimize = async (vehicleId) => {
    setOptimizing(vehicleId);
    try {
      const r = await api.post(`/routes/optimize/${vehicleId}`);
      setRoutes(prev => {
        const idx = prev.findIndex(rt => rt.vehicleId === vehicleId);
        if (idx >= 0) { const updated = [...prev]; updated[idx] = r.data.route; return updated; }
        return [...prev, r.data.route];
      });
      setSelected(r.data.route);
    } catch { } finally { setOptimizing(null); }
  };

  const selectedRoute = selected || routes[0];
  const priorityColor = { critical: '#ef4444', high: '#f59e0b', normal: '#22c55e' };

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <div className="page-header">
        <h1>🗺️ Route Optimization</h1>
        <p>AI-powered dynamic collection route planning</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 20 }}>
        {/* Vehicle list */}
        <div>
          <div className="card" style={{ marginBottom: 16 }}>
            <div className="card-title" style={{ marginBottom: 14 }}>🚛 Fleet</div>
            {vehicles.map(v => (
              <div key={v.vehicleId} style={{
                padding: '12px', borderRadius: 10, border: '1px solid #e5e7eb', marginBottom: 8,
                background: selectedRoute?.vehicleId === v.vehicleId ? '#f0fdf4' : '#f9fafb',
                borderColor: selectedRoute?.vehicleId === v.vehicleId ? '#16a34a' : '#e5e7eb',
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ fontSize: 13.5, fontWeight: 700 }}>{v.vehicleId}</div>
                    <div style={{ fontSize: 12, color: '#6b7280' }}>{v.driver} • {v.assignedWard}</div>
                    <div style={{ fontSize: 11, color: '#9ca3af' }}>⛽ {v.fuelLevel}% | Load: {Math.round((v.currentLoad / v.capacity) * 100)}%</div>
                  </div>
                  <span className={`badge ${v.status === 'active' ? 'badge-green' : v.status === 'overloaded' ? 'badge-red' : 'badge-amber'}`}>{v.status}</span>
                </div>
                <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                  <button className="btn btn-sm btn-outline" onClick={() => setSelected(routes.find(r => r.vehicleId === v.vehicleId) || null)} style={{ flex: 1, justifyContent: 'center' }}>
                    View Route
                  </button>
                  <button className="btn btn-sm btn-primary" onClick={() => handleOptimize(v.vehicleId)} disabled={optimizing === v.vehicleId || v.status === 'maintenance'} style={{ flex: 1, justifyContent: 'center' }}>
                    {optimizing === v.vehicleId ? '⏳' : '🤖 Optimize'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Route detail */}
        <div>
          {selectedRoute ? (
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                <div>
                  <div className="card-title">Route: {selectedRoute.vehicleId}</div>
                  <div style={{ fontSize: 12, color: '#6b7280', marginTop: 2 }}>
                    {selectedRoute.stops?.length} stops • ~{selectedRoute.totalDistance} km • ~{selectedRoute.estimatedDuration} min
                  </div>
                </div>
                <span className="badge badge-green">Active</span>
              </div>

              {/* AI rationale */}
              {selectedRoute.aiRationale && (
                <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 8, padding: '10px 14px', marginBottom: 16, fontSize: 13, color: '#374151' }}>
                  🤖 <strong>AI Rationale:</strong> {selectedRoute.aiRationale}
                </div>
              )}

              {/* Stops timeline */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                {selectedRoute.stops?.map((stop, i) => (
                  <div key={stop.stopId} style={{ display: 'flex', gap: 12 }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                      <div style={{ width: 30, height: 30, borderRadius: '50%', background: priorityColor[stop.priority] || '#e5e7eb', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: 12, fontWeight: 700, flexShrink: 0 }}>
                        {stop.stopId}
                      </div>
                      {i < selectedRoute.stops.length - 1 && <div style={{ width: 2, flex: 1, background: '#e5e7eb', margin: '4px 0' }} />}
                    </div>
                    <div style={{ paddingBottom: i < selectedRoute.stops.length - 1 ? 16 : 0, flex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                          <div style={{ fontSize: 13.5, fontWeight: 600, color: '#374151' }}>{stop.address}</div>
                          <div style={{ fontSize: 12, color: '#9ca3af' }}>
                            🕐 {stop.estimatedTime} • {stop.collectionType}
                            {stop.missedDays > 0 && <span style={{ color: '#ef4444', fontWeight: 600, marginLeft: 8 }}>⚠ {stop.missedDays} days missed</span>}
                          </div>
                        </div>
                        <span className={`badge ${stop.priority === 'critical' ? 'badge-red' : stop.priority === 'high' ? 'badge-amber' : 'badge-green'}`}>
                          {stop.priority}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {selectedRoute.aiRecommendation && (
                <div style={{ marginTop: 16, padding: '10px 14px', background: '#fffbeb', borderRadius: 8, fontSize: 13, color: '#374151', border: '1px solid #fde68a' }}>
                  💡 {selectedRoute.aiRecommendation}
                </div>
              )}
            </div>
          ) : (
            <div className="card" style={{ textAlign: 'center', padding: 60, color: '#9ca3af' }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>🗺️</div>
              <div>Select a vehicle and click <strong>Optimize</strong> to generate an AI-optimized route</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
