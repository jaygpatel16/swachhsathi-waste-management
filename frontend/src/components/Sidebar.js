import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const icons = {
  home: '🏠', complaints: '📋', chat: '🤖', segregation: '♻️',
  dashboard: '📊', routes: '🗺️', grievances: '📁', analytics: '📈',
  workers: '👷', admin: '⚙️', track: '🔍',
};

export default function Sidebar({ open, onClose }) {
  const { user, logout } = useAuth();

  const citizenLinks = [
    { to: '/', icon: icons.home, label: 'Home' },
    { to: '/report', icon: icons.complaints, label: 'Report Problem' },
    { to: '/my-complaints', icon: icons.track, label: 'My Complaints' },
    { to: '/chat', icon: icons.chat, label: 'AI Waste Assistant' },
    { to: '/segregation', icon: icons.segregation, label: 'Segregation Guide' },
  ];

  const officerLinks = [
    { to: '/officer', icon: icons.dashboard, label: 'Overview Dashboard' },
    { to: '/officer/wards', icon: icons.analytics, label: 'Ward Performance' },
    { to: '/officer/grievances', icon: icons.grievances, label: 'Grievance Management' },
    { to: '/officer/routes', icon: icons.routes, label: 'Route Optimization' },
    { to: '/officer/circular', icon: icons.segregation, label: 'Circular Economy' },
  ];

  const adminLinks = [
    { to: '/admin', icon: icons.admin, label: 'System Overview' },
    ...officerLinks,
  ];

  const workerLinks = [
    { to: '/worker', icon: icons.home, label: 'My Tasks' },
    { to: '/worker/route', icon: icons.routes, label: 'My Route' },
  ];

  const links = user?.role === 'officer' ? officerLinks
    : user?.role === 'admin' ? adminLinks
    : user?.role === 'worker' ? workerLinks
    : citizenLinks;

  return (
    <>
      {open && <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.4)', zIndex: 99 }} onClick={onClose} />}
      <aside className={`sidebar${open ? ' open' : ''}`}>
        <div className="sidebar-logo">
          <h2>♻️ SwachhSathi</h2>
          <p>Municipal Waste Management</p>
        </div>

        {/* User info */}
        <div style={{ padding: '12px 16px', borderBottom: '1px solid #f3f4f6', display: 'flex', alignItems: 'center', gap: 10 }}>
          <div className="user-avatar">{user?.name?.[0] || '?'}</div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#374151' }}>{user?.name || 'Guest'}</div>
            <div style={{ fontSize: 11, color: '#9ca3af', textTransform: 'capitalize' }}>{user?.role}</div>
          </div>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section">Menu</div>
          {links.map(link => (
            <NavLink key={link.to} to={link.to} end={link.to === '/' || link.to === '/officer'} className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`} onClick={onClose}>
              <span style={{ fontSize: 16 }}>{link.icon}</span>
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div style={{ padding: '12px 16px', borderTop: '1px solid #f3f4f6', marginTop: 'auto', position: 'absolute', bottom: 0, left: 0, right: 0 }}>
          <button className="btn btn-secondary" style={{ width: '100%', justifyContent: 'center' }} onClick={logout}>
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
}
