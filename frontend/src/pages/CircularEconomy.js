import React, { useState, useEffect } from 'react';
import api from '../api';
import { LoadingSpinner, ComplianceMeter } from '../components/Common';
import {
  PieChart, Pie, Cell, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

const COLORS = ['#22c55e', '#3b82f6', '#f59e0b', '#ef4444', '#a855f7', '#06b6d4'];

export default function CircularEconomy() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/analytics/circular-economy').then(r => setStats(r.data.stats)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;
  if (!stats) return null;

  const wasteFlowData = [
    { name: 'Recycled', value: stats.recycled, fill: '#3b82f6' },
    { name: 'Composted', value: stats.composted, fill: '#22c55e' },
    { name: 'Recovered', value: stats.recovered, fill: '#f59e0b' },
    { name: 'Landfill', value: stats.landfillBound, fill: '#ef4444' },
  ];

  const typeData = Object.entries(stats.wasteByType).map(([type, val]) => ({ name: type, value: val }));

  return (
    <div>
      <div className="page-header">
        <h1>🔄 Circular Economy Dashboard</h1>
        <p>Track waste diversion, recycling, and circular economy progress</p>
      </div>

      {/* Landfill diversion banner */}
      <div style={{ background: 'linear-gradient(135deg, #16a34a, #059669)', borderRadius: 16, padding: '24px 28px', marginBottom: 24, color: 'white' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20 }}>
          <div>
            <div style={{ fontSize: 11, opacity: .8, marginBottom: 4 }}>Total Generated</div>
            <div style={{ fontSize: 28, fontWeight: 800 }}>{stats.totalWasteGenerated}<span style={{ fontSize: 14 }}> MT</span></div>
          </div>
          <div>
            <div style={{ fontSize: 11, opacity: .8, marginBottom: 4 }}>Landfill Diverted</div>
            <div style={{ fontSize: 28, fontWeight: 800, color: '#bbf7d0' }}>{stats.landfillDiverted}<span style={{ fontSize: 14 }}> MT</span></div>
          </div>
          <div>
            <div style={{ fontSize: 11, opacity: .8, marginBottom: 4 }}>Diversion Rate</div>
            <div style={{ fontSize: 28, fontWeight: 800, color: '#bbf7d0' }}>{(stats.landfillDiverted / stats.totalWasteGenerated * 100).toFixed(1)}%</div>
          </div>
          <div>
            <div style={{ fontSize: 11, opacity: .8, marginBottom: 4 }}>Recycling Rate</div>
            <div style={{ fontSize: 28, fontWeight: 800 }}>{stats.recyclingRate}%</div>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
        {/* Waste flow pie */}
        <div className="card">
          <div className="card-title" style={{ marginBottom: 8 }}>Daily Waste Flow</div>
          <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 4 }}>Destination of collected waste (MT/day)</div>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie data={wasteFlowData} dataKey="value" outerRadius={90} cx="50%" cy="50%" label={({ name, value }) => `${name}: ${value}`}>
                {wasteFlowData.map((d, i) => <Cell key={i} fill={d.fill} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Monthly trend */}
        <div className="card">
          <div className="card-title" style={{ marginBottom: 16 }}>Landfill Diversion Trend (Monthly)</div>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={stats.monthlyTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="generated" stroke="#e5e7eb" strokeWidth={2} name="Generated" dot={false} />
              <Line type="monotone" dataKey="diverted" stroke="#22c55e" strokeWidth={2.5} name="Diverted" dot={{ fill: '#22c55e', r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Circular metrics */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 20 }}>
        {[
          { label: 'Recycled', value: stats.recycled, rate: stats.recyclingRate, icon: '♻️', color: '#3b82f6', desc: 'Plastic, paper, glass, metal' },
          { label: 'Composted', value: stats.composted, rate: stats.compostingRate, icon: '🌱', color: '#22c55e', desc: 'Wet waste → organic fertilizer' },
          { label: 'Recovered', value: stats.recovered, rate: stats.recoveryRate, icon: '⚡', color: '#f59e0b', desc: 'Waste-to-energy & RDF' },
        ].map(m => (
          <div key={m.label} className="card" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>{m.icon}</div>
            <div style={{ fontSize: 22, fontWeight: 800, color: m.color }}>{m.value} MT</div>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#374151' }}>{m.label}/day</div>
            <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 8 }}>{m.desc}</div>
            <div style={{ background: '#f3f4f6', borderRadius: 99, height: 8, overflow: 'hidden' }}>
              <div style={{ height: '100%', background: m.color, width: `${m.rate}%`, borderRadius: 99 }} />
            </div>
            <div style={{ fontSize: 12, color: m.color, fontWeight: 600, marginTop: 4 }}>{m.rate}% rate</div>
          </div>
        ))}
      </div>

      {/* Waste type breakdown */}
      <div className="card">
        <div className="card-title" style={{ marginBottom: 16 }}>Waste Type Distribution (MT/day)</div>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={typeData} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
            <XAxis type="number" tick={{ fontSize: 11 }} />
            <YAxis dataKey="name" type="category" tick={{ fontSize: 12 }} width={90} />
            <Tooltip />
            <Bar dataKey="value" radius={[0, 4, 4, 0]}>
              {typeData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
