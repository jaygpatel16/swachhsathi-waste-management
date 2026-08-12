import React, { useState, useEffect } from 'react';
import api from '../api';
import { LoadingSpinner, InsightBox, ComplianceMeter } from '../components/Common';

export default function WardPerformance() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedWard, setSelectedWard] = useState(null);

  useEffect(() => {
    api.get('/analytics/dashboard').then(r => {
      setData(r.data.data);
      setSelectedWard(r.data.data.wards?.[0]?.wardId);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;
  if (!data) return null;

  const { wards, wardInsights } = data;
  const ward = wards.find(w => w.wardId === selectedWard);
  const insights = wardInsights?.find(wi => wi.wardId === selectedWard);
  const efficiency = ward ? ((ward.wasteCollected / ward.wasteGenerated) * 100).toFixed(1) : 0;

  return (
    <div>
      <div className="page-header">
        <h1>🏘️ Ward Performance</h1>
        <p>Detailed analytics for each municipal ward</p>
      </div>

      {/* Ward cards grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 12, marginBottom: 24 }}>
        {wards.map(w => {
          const eff = ((w.wasteCollected / w.wasteGenerated) * 100).toFixed(0);
          const isHighRisk = w.segregationCompliance < 60 || w.missedCollections > 5;
          return (
            <div key={w.wardId} className="card" onClick={() => setSelectedWard(w.wardId)} style={{
              cursor: 'pointer', borderColor: selectedWard === w.wardId ? '#16a34a' : isHighRisk ? '#fca5a5' : '#e5e7eb',
              background: selectedWard === w.wardId ? '#f0fdf4' : 'white',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                <div>
                  <div style={{ fontSize: 13.5, fontWeight: 700, color: '#374151' }}>{w.name}</div>
                  <div style={{ fontSize: 11, color: '#9ca3af' }}>{w.area} • Pop: {w.population.toLocaleString()}</div>
                </div>
                {isHighRisk && <span style={{ fontSize: 16 }}>⚠️</span>}
              </div>
              <ComplianceMeter value={w.segregationCompliance} label="Segregation" />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginTop: 8, color: '#6b7280' }}>
                <span>Eff: <strong style={{ color: eff >= 90 ? '#16a34a' : eff >= 80 ? '#d97706' : '#ef4444' }}>{eff}%</strong></span>
                <span>Missed: <strong style={{ color: w.missedCollections > 5 ? '#ef4444' : '#374151' }}>{w.missedCollections}</strong></span>
                <span>Complaints: <strong>{w.complaintCount}</strong></span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Ward Detail */}
      {ward && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          <div className="card">
            <div className="card-title" style={{ marginBottom: 16 }}>{ward.name} – Details</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, fontSize: 13, marginBottom: 16 }}>
              <div style={{ padding: '12px', background: '#f0fdf4', borderRadius: 10 }}>
                <div style={{ color: '#9ca3af', fontSize: 11 }}>Waste Generated</div>
                <div style={{ fontSize: 22, fontWeight: 700, color: '#16a34a' }}>{ward.wasteGenerated}<span style={{ fontSize: 12 }}> MT/day</span></div>
              </div>
              <div style={{ padding: '12px', background: '#eff6ff', borderRadius: 10 }}>
                <div style={{ color: '#9ca3af', fontSize: 11 }}>Waste Collected</div>
                <div style={{ fontSize: 22, fontWeight: 700, color: '#2563eb' }}>{ward.wasteCollected}<span style={{ fontSize: 12 }}> MT/day</span></div>
              </div>
              <div style={{ padding: '12px', background: '#fdf4ff', borderRadius: 10 }}>
                <div style={{ color: '#9ca3af', fontSize: 11 }}>Segregation Compliance</div>
                <div style={{ fontSize: 22, fontWeight: 700, color: ward.segregationCompliance >= 75 ? '#16a34a' : ward.segregationCompliance >= 50 ? '#d97706' : '#ef4444' }}>{ward.segregationCompliance}%</div>
              </div>
              <div style={{ padding: '12px', background: '#fef9c3', borderRadius: 10 }}>
                <div style={{ color: '#9ca3af', fontSize: 11 }}>Collection Efficiency</div>
                <div style={{ fontSize: 22, fontWeight: 700, color: '#d97706' }}>{efficiency}%</div>
              </div>
              <div style={{ padding: '12px', background: '#fef2f2', borderRadius: 10 }}>
                <div style={{ color: '#9ca3af', fontSize: 11 }}>Missed Collections</div>
                <div style={{ fontSize: 22, fontWeight: 700, color: ward.missedCollections > 5 ? '#ef4444' : '#374151' }}>{ward.missedCollections}</div>
              </div>
              <div style={{ padding: '12px', background: '#fff7ed', borderRadius: 10 }}>
                <div style={{ color: '#9ca3af', fontSize: 11 }}>Active Complaints</div>
                <div style={{ fontSize: 22, fontWeight: 700, color: '#d97706' }}>{ward.complaintCount}</div>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-title" style={{ marginBottom: 14 }}>🤖 AI Ward Insights</div>
            {insights?.insights?.length > 0
              ? insights.insights.map((ins, i) => <InsightBox key={i} type={ins.type} message={ins.message} action={ins.action} />)
              : <div style={{ color: '#9ca3af', fontSize: 13 }}>No insights available for this ward.</div>
            }
          </div>
        </div>
      )}
    </div>
  );
}
