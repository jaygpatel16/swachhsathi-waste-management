import React, { useState, useEffect } from 'react';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { LoadingSpinner } from '../components/Common';

const WASTE_BINS = [
  {
    color: '#22c55e', bg: '#f0fdf4', borderColor: '#86efac', label: 'Green Bin', type: 'Wet Waste',
    icon: '🥬', examples: ['Vegetable peels', 'Fruit waste', 'Leftover food', 'Tea bags / coffee grounds', 'Flowers', 'Garden waste', 'Egg shells'],
    tip: 'Wet waste can be composted into valuable fertilizer. Drain excess water before placing in the bin.',
    circular: 'Composting wet waste reduces methane emissions from landfills and creates organic fertilizer.',
  },
  {
    color: '#3b82f6', bg: '#eff6ff', borderColor: '#93c5fd', label: 'Blue Bin', type: 'Dry Waste',
    icon: '📦', examples: ['Paper & newspapers', 'Cardboard', 'Plastic bottles & bags', 'Glass bottles', 'Metal cans', 'Fabric & cloth', 'Rubber items'],
    tip: 'Rinse plastic and glass containers before placing in the blue bin. Flatten cardboard boxes to save space.',
    circular: 'Recycling dry waste saves significant energy and raw materials. 1 ton of recycled paper saves 17 trees.',
  },
  {
    color: '#ef4444', bg: '#fef2f2', borderColor: '#fca5a5', label: 'Red Bin', type: 'Hazardous Waste',
    icon: '☣️', examples: ['Batteries', 'Medicines / expired drugs', 'Pesticides / chemicals', 'Paint / solvents', 'Fluorescent bulbs', 'E-waste (phones, laptops)', 'Motor oil'],
    tip: 'Never mix hazardous waste with regular waste. It can contaminate soil and groundwater. Contact AMC for special collection.',
    circular: 'E-waste contains valuable metals like gold, silver, and copper that can be recovered and reused.',
  },
  {
    color: '#f59e0b', bg: '#fffbeb', borderColor: '#fcd34d', label: 'Special', type: 'Domestic Hazardous',
    icon: '⚗️', examples: ['Sanitary products', 'Diapers', 'Bandages', 'Used syringes (in sharps container)', 'Nail polish', 'Hair dye'],
    tip: 'Wrap sharps carefully and label them. Sanitary products should be wrapped before disposal.',
    circular: 'Proper disposal prevents disease transmission and protects waste collection workers.',
  },
];

export default function SegregationGuide() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('guide');
  const [checkData, setCheckData] = useState({ wetCompliance: false, dryCompliance: false, hazardousCompliance: false });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [nudge, setNudge] = useState('');

  useEffect(() => {
    api.get('/segregation/nudge').then(r => setNudge(r.data.nudge || '')).catch(() => {});
  }, []);

  const handleCheck = async () => {
    setSubmitting(true);
    try {
      await api.post('/segregation/record', checkData);
      setSubmitted(true);
    } catch { } finally { setSubmitting(false); }
  };

  return (
    <div>
      <div className="page-header">
        <h1>♻️ Waste Segregation Guide</h1>
        <p>Learn how to segregate waste properly and contribute to a cleaner Gujarat</p>
      </div>

      {nudge && (
        <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 12, padding: '12px 16px', marginBottom: 20, display: 'flex', gap: 10, alignItems: 'flex-start' }}>
          <span style={{ fontSize: 20 }}>🤖</span>
          <div style={{ fontSize: 13.5, color: '#374151' }}>{nudge}</div>
        </div>
      )}

      <div className="tabs">
        <div className={`tab${activeTab === 'guide' ? ' active' : ''}`} onClick={() => setActiveTab('guide')}>📚 Bin Guide</div>
        <div className={`tab${activeTab === 'circular' ? ' active' : ''}`} onClick={() => setActiveTab('circular')}>🔄 Circular Economy</div>
        <div className={`tab${activeTab === 'check' ? ' active' : ''}`} onClick={() => setActiveTab('check')}>✅ Daily Check-in</div>
      </div>

      {activeTab === 'guide' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
          {WASTE_BINS.map(bin => (
            <div key={bin.type} style={{ background: bin.bg, border: `1.5px solid ${bin.borderColor}`, borderRadius: 14, overflow: 'hidden' }}>
              <div style={{ padding: '16px 20px', borderBottom: `1px solid ${bin.borderColor}` }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                  <span style={{ fontSize: 28 }}>{bin.icon}</span>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: bin.color }}>{bin.label}</div>
                    <div style={{ fontSize: 12, color: '#6b7280' }}>{bin.type}</div>
                  </div>
                </div>
              </div>
              <div style={{ padding: '14px 20px' }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 8 }}>Items that go here:</div>
                <ul style={{ paddingLeft: 16, margin: 0 }}>
                  {bin.examples.map((ex, i) => (
                    <li key={i} style={{ fontSize: 13, color: '#4b5563', marginBottom: 3 }}>{ex}</li>
                  ))}
                </ul>
                <div style={{ marginTop: 12, padding: '8px 12px', background: 'rgba(255,255,255,.7)', borderRadius: 8, fontSize: 12, color: '#374151' }}>
                  💡 {bin.tip}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'circular' && (
        <div>
          <div className="card" style={{ marginBottom: 16, background: 'linear-gradient(135deg, #f0fdf4, #dcfce7)', border: '1px solid #bbf7d0' }}>
            <h2 style={{ fontSize: 18, fontWeight: 700, color: '#16a34a', marginBottom: 8 }}>🔄 The Circular Economy</h2>
            <p style={{ fontSize: 13.5, color: '#374151', lineHeight: 1.7 }}>
              A circular economy keeps materials in use for as long as possible. Instead of a linear "take-make-dispose" model, it focuses on <strong>reduce, reuse, recycle, and recover</strong> — keeping waste out of landfills and creating value.
            </p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 14 }}>
            {WASTE_BINS.map(bin => (
              <div key={bin.type} className="card">
                <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                  <span style={{ fontSize: 24 }}>{bin.icon}</span>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 14, color: bin.color, marginBottom: 4 }}>{bin.type}</div>
                    <div style={{ fontSize: 13, color: '#4b5563' }}>{bin.circular}</div>
                  </div>
                </div>
              </div>
            ))}
            <div className="card" style={{ background: '#fdf4ff', border: '1px solid #e9d5ff' }}>
              <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                <span style={{ fontSize: 24 }}>🏭</span>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14, color: '#7c3aed', marginBottom: 4 }}>Industrial Symbiosis</div>
                  <div style={{ fontSize: 13, color: '#4b5563' }}>Waste from one industry becomes raw material for another, closing the loop and reducing overall waste generation.</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'check' && (
        <div style={{ maxWidth: 480, margin: '0 auto' }}>
          {submitted ? (
            <div className="card" style={{ textAlign: 'center', padding: 40 }}>
              <div style={{ fontSize: 56, marginBottom: 12 }}>🌟</div>
              <h2 style={{ fontSize: 18, fontWeight: 700, color: '#16a34a', marginBottom: 8 }}>Thank you for checking in!</h2>
              <p style={{ color: '#6b7280', fontSize: 13.5 }}>Your segregation record has been submitted. Keep up the great work!</p>
              <button className="btn btn-outline" style={{ marginTop: 20 }} onClick={() => { setSubmitted(false); setCheckData({ wetCompliance: false, dryCompliance: false, hazardousCompliance: false }); }}>
                Submit Another
              </button>
            </div>
          ) : (
            <div className="card">
              <div className="card-title" style={{ marginBottom: 6 }}>Daily Segregation Check-in</div>
              <p style={{ fontSize: 13, color: '#6b7280', marginBottom: 20 }}>Did you segregate your waste properly today?</p>
              {[
                { key: 'wetCompliance', label: '🥬 Green Bin – Wet Waste', desc: 'Food, vegetable peels, garden waste' },
                { key: 'dryCompliance', label: '📦 Blue Bin – Dry Waste', desc: 'Paper, plastic, glass, metal' },
                { key: 'hazardousCompliance', label: '☣️ Red Bin – Hazardous', desc: 'Batteries, medicines, chemicals' },
              ].map(item => (
                <div key={item.key} onClick={() => setCheckData(d => ({ ...d, [item.key]: !d[item.key] }))} style={{
                  padding: '14px', borderRadius: 10, border: `1.5px solid ${checkData[item.key] ? '#16a34a' : '#e5e7eb'}`,
                  background: checkData[item.key] ? '#f0fdf4' : '#f9fafb', cursor: 'pointer', marginBottom: 10,
                  display: 'flex', alignItems: 'center', gap: 12, transition: 'all .15s',
                }}>
                  <div style={{ width: 22, height: 22, borderRadius: 6, border: `2px solid ${checkData[item.key] ? '#16a34a' : '#d1d5db'}`, background: checkData[item.key] ? '#16a34a' : 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: 13, flexShrink: 0 }}>
                    {checkData[item.key] ? '✓' : ''}
                  </div>
                  <div>
                    <div style={{ fontSize: 13.5, fontWeight: 600, color: '#374151' }}>{item.label}</div>
                    <div style={{ fontSize: 12, color: '#9ca3af' }}>{item.desc}</div>
                  </div>
                </div>
              ))}
              <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: 8 }} onClick={handleCheck} disabled={submitting}>
                {submitting ? 'Submitting…' : '✅ Submit Check-in'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
