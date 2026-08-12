import React from 'react';

const statusMeta = {
  submitted: { label: 'Submitted', cls: 'status-submitted' },
  assigned: { label: 'Assigned', cls: 'status-assigned' },
  in_progress: { label: 'In Progress', cls: 'status-in_progress' },
  resolved: { label: 'Resolved', cls: 'status-resolved' },
  rejected: { label: 'Rejected', cls: 'status-rejected' },
  escalated: { label: 'Escalated', cls: 'status-escalated' },
};

const priorityMeta = {
  critical: { label: 'Critical', cls: 'priority-critical' },
  high: { label: 'High', cls: 'priority-high' },
  medium: { label: 'Medium', cls: 'priority-medium' },
  low: { label: 'Low', cls: 'priority-low' },
};

const categoryLabels = {
  missed_collection: 'Missed Collection',
  overflowing_bin: 'Overflowing Bin',
  illegal_dumping: 'Illegal Dumping',
  mixed_waste_collection: 'Mixed Collection',
  hazardous_waste: 'Hazardous Waste',
  vehicle_delay: 'Vehicle Delay',
  stray_animals_waste: 'Stray Animals',
  other: 'Other',
};

export function StatusBadge({ status }) {
  const m = statusMeta[status] || { label: status, cls: 'status-submitted' };
  return <span className={`status-pill ${m.cls}`}>{m.label}</span>;
}

export function PriorityBadge({ priority }) {
  const m = priorityMeta[priority] || { label: priority, cls: 'priority-medium' };
  return <span className={m.cls}>{m.label}</span>;
}

export function CategoryLabel({ category }) {
  return <span>{categoryLabels[category] || category}</span>;
}

export function timeAgo(iso) {
  if (!iso) return '–';
  const diff = (Date.now() - new Date(iso)) / 1000;
  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

export function formatDate(iso) {
  if (!iso) return '–';
  return new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export function LoadingSpinner() {
  return <div className="loading"><div className="spinner" /></div>;
}

export function EmptyState({ title, subtitle, icon }) {
  return (
    <div className="empty-state">
      <div style={{ fontSize: 40, marginBottom: 8 }}>{icon || '📭'}</div>
      <h3>{title || 'No data found'}</h3>
      {subtitle && <p style={{ fontSize: 13 }}>{subtitle}</p>}
    </div>
  );
}

export function InsightBox({ type, message, action }) {
  const cls = { alert: 'insight-alert', warning: 'insight-warning', info: 'insight-info', positive: 'insight-positive' };
  const emoji = { alert: '🚨', warning: '⚠️', info: 'ℹ️', positive: '✅' };
  return (
    <div className={`insight-box ${cls[type] || 'insight-info'}`}>
      <span style={{ fontSize: 16, flexShrink: 0 }}>{emoji[type] || 'ℹ️'}</span>
      <div>
        <div>{message}</div>
        {action && <div style={{ fontSize: 12, color: '#6b7280', marginTop: 3 }}>→ {action}</div>}
      </div>
    </div>
  );
}

export function ComplianceMeter({ value, label }) {
  const color = value >= 75 ? '#22c55e' : value >= 50 ? '#f59e0b' : '#ef4444';
  return (
    <div>
      {label && <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
        <span style={{ color: '#6b7280' }}>{label}</span>
        <span style={{ fontWeight: 600, color }}>{value}%</span>
      </div>}
      <div className="progress-bar">
        <div className="progress-fill" style={{ width: `${value}%`, background: color }} />
      </div>
    </div>
  );
}

export function StatCard({ label, value, unit, icon, color, change, changePct }) {
  const bgColor = color || '#16a34a';
  return (
    <div className="stat-card">
      <div className="icon-wrap" style={{ background: bgColor + '15' }}>
        <span style={{ fontSize: 20 }}>{icon}</span>
      </div>
      <div className="label">{label}</div>
      <div className="value" style={{ color: bgColor }}>
        {value}<span style={{ fontSize: 14, fontWeight: 500, color: '#6b7280', marginLeft: 2 }}>{unit}</span>
      </div>
      {change !== undefined && (
        <div className="change" style={{ color: change >= 0 ? '#16a34a' : '#dc2626' }}>
          {change >= 0 ? '↑' : '↓'} {Math.abs(change)}{changePct ? '%' : ''} vs last week
        </div>
      )}
    </div>
  );
}
