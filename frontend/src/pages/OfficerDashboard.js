import React, { useState, useEffect } from 'react';
import api from '../api';
import { StatCard, InsightBox, LoadingSpinner, ComplianceMeter } from '../components/Common';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

const COLORS = ['#22c55e', '#3b82f6', '#ef4444', '#f59e0b', '#a855f7', '#06b6d4'];

export default function OfficerDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [aiSummary, setAiSummary] = useState('');

  useEffect(() => {
    Promise.all([
      api.get('/analytics/dashboard'),
      api.get('/grievances/summary/ai'),
    ]).then(([dashRes, summaryRes]) => {
      setData(dashRes.data.data);
      setAiSummary(summaryRes.data.summary || '');
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;
  if (!data) return <div>Failed to load dashboard data.</div>;

  const { summary, wards, wardInsights, vehicleStats, circularEconomy } = data;

  const wardChartData = wards.map(w => ({
    name: w.name.split(' ').slice(0, 2).join(' '),
    Generated: w.wasteGenerated,
    Collected: w.wasteCollected,
    Compliance: w.segregationCompliance,
  }));

  const grievancePieData = [
    { name: 'Open', value: summary.openGrievances },
    { name: 'Resolved', value: summary.resolvedGrievances },
    { name: 'Escalated', value: summary.escalatedGrievances },
  ];

  const circularData = [
    { name: 'Recycled', value: circularEconomy.recycled },
    { name: 'Composted', value: circularEconomy.composted },
    { name: 'Recovered', value: circularEconomy.recovered },
    { name: 'Landfill', value: circularEconomy.landfillBound },
  ];

  return (
    <div>
      <div className="page-header">
        <h1>📊 Officer Dashboard</h1>
        <p>Real-time waste management overview powered by Ward Analytics Agent</p>
      </div>

      {/* Summary Stats */}
      <div className="stat-cards">
        <StatCard label="Total Waste Collected" value={summary.totalWasteCollected} unit="MT/day" icon="🚛" color="#16a34a" />
        <StatCard label="Collection Efficiency" value={summary.collectionEfficiency} unit="%" icon="📈" color="#2563eb" />
        <StatCard label="Avg Segregation" value={summary.avgSegregationCompliance} unit="%" icon="♻️" color="#7c3aed" />
        <StatCard label="Missed Collections" value={summary.totalMissedCollections} unit="" icon="⚠️" color="#d97706" />
        <StatCard label="Open Grievances" value={summary.openGrievances} unit="" icon="📋" color="#ef4444" />
        <StatCard label="Resolved Today" value={summary.resolvedGrievances} unit="" icon="✅" color="#16a34a" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 20, marginBottom: 20 }}>
        {/* Ward Collection Chart */}
        <div className="card">
          <div className="card-header"><div className="card-title">Ward-wise Collection Performance</div></div>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={wardChartData} margin={{ top: 5, right: 10, left: 0, bottom: 60 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
              <XAxis dataKey="name" tick={{ fontSize: 10 }} angle={-30} textAnchor="end" />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Legend />
              <Bar dataKey="Generated" fill="#e5e7eb" radius={[3, 3, 0, 0]} />
              <Bar dataKey="Collected" fill="#22c55e" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Grievance Pie */}
        <div className="card">
          <div className="card-header"><div className="card-title">Grievance Status</div></div>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={grievancePieData} dataKey="value" cx="50%" cy="50%" outerRadius={80} label={({ name, value }) => `${name}: ${value}`} labelLine={false}>
                {grievancePieData.map((_, i) => <Cell key={i} fill={['#ef4444', '#22c55e', '#a855f7'][i]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ textAlign: 'center', fontSize: 13, color: '#6b7280' }}>
            Avg resolution: <strong>{summary.avgResolutionHours}h</strong>
          </div>
        </div>
      </div>

      {/* AI Grievance Summary */}
      {aiSummary && (
        <div className="card" style={{ marginBottom: 20, background: '#f0fdf4', border: '1px solid #bbf7d0' }}>
          <div style={{ display: 'flex', gap: 10, marginBottom: 10 }}>
            <span style={{ fontSize: 18 }}>🤖</span>
            <div className="card-title" style={{ color: '#16a34a' }}>IBM Granite AI – Grievance Situation Report</div>
          </div>
          <div style={{ fontSize: 13.5, color: '#374151', whiteSpace: 'pre-line', lineHeight: 1.7 }}>{aiSummary}</div>
        </div>
      )}

      {/* Ward Insights */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
        {wardInsights?.slice(0, 2).map(wi => (
          <div key={wi.wardId} className="card">
            <div className="card-title" style={{ marginBottom: 12 }}>🏘️ {wi.wardName}</div>
            {wi.insights?.map((ins, i) => <InsightBox key={i} type={ins.type} message={ins.message} action={ins.action} />)}
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
        {/* Compliance by ward */}
        <div className="card">
          <div className="card-title" style={{ marginBottom: 14 }}>Segregation Compliance by Ward</div>
          {wards.map(w => (
            <div key={w.wardId} style={{ marginBottom: 10 }}>
              <ComplianceMeter value={w.segregationCompliance} label={w.name.split(' ').slice(0, 2).join(' ')} />
            </div>
          ))}
        </div>

        {/* Circular Economy */}
        <div className="card">
          <div className="card-title" style={{ marginBottom: 8 }}>♻️ Circular Economy</div>
          <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 14 }}>Daily waste flow (MT)</div>
          <ResponsiveContainer width="100%" height={190}>
            <PieChart>
              <Pie data={circularData} dataKey="value" cx="50%" cy="50%" outerRadius={75} label={({ name, value }) => `${name} ${value}`}>
                {circularData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ textAlign: 'center', fontSize: 13, color: '#16a34a', fontWeight: 600, marginTop: 6 }}>
            {circularEconomy.recyclingRate + circularEconomy.compostingRate + circularEconomy.recoveryRate}% diverted from landfill
          </div>
        </div>
      </div>

      {/* Vehicle Performance */}
      <div className="card">
        <div className="card-title" style={{ marginBottom: 14 }}>🚛 Fleet Status</div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Vehicle</th><th>Driver</th><th>Type</th><th>Ward</th><th>Load</th><th>Fuel</th><th>Status</th></tr></thead>
            <tbody>
              {vehicleStats.map(v => (
                <tr key={v.vehicleId}>
                  <td><strong>{v.vehicleId}</strong></td>
                  <td>{v.driver}</td>
                  <td style={{ fontSize: 12, color: '#6b7280' }}>{v.type}</td>
                  <td>{v.assignedWard}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div className="progress-bar" style={{ width: 60 }}><div className="progress-fill" style={{ width: `${v.loadPercent}%`, background: v.loadPercent > 90 ? '#ef4444' : v.loadPercent > 70 ? '#f59e0b' : '#22c55e' }} /></div>
                      <span style={{ fontSize: 12 }}>{v.loadPercent}%</span>
                    </div>
                  </td>
                  <td><span style={{ fontSize: 12, color: v.fuelLevel < 40 ? '#ef4444' : '#374151' }}>⛽ {v.fuelLevel}%</span></td>
                  <td>
                    <span className={`badge ${v.status === 'active' ? 'badge-green' : v.status === 'maintenance' ? 'badge-amber' : v.status === 'overloaded' ? 'badge-red' : 'badge-gray'}`}>
                      {v.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
