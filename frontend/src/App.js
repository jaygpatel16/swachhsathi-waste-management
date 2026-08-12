import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Sidebar from './components/Sidebar';
import LoginPage from './pages/LoginPage';
import CitizenHome from './pages/CitizenHome';
import ReportComplaint from './pages/ReportComplaint';
import MyComplaints from './pages/MyComplaints';
import ComplaintDetail from './pages/ComplaintDetail';
import ChatAssistant from './pages/ChatAssistant';
import SegregationGuide from './pages/SegregationGuide';
import OfficerDashboard from './pages/OfficerDashboard';
import GrievanceManagement from './pages/GrievanceManagement';
import WardPerformance from './pages/WardPerformance';
import RouteOptimization from './pages/RouteOptimization';
import CircularEconomy from './pages/CircularEconomy';
import WorkerDashboard from './pages/WorkerDashboard';

function AppRoutes() {
  const { user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  return (
    <div className="app-layout">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="main-content">
        {/* Topbar */}
        <div className="topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button className="hamburger" onClick={() => setSidebarOpen(true)}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            </button>
            <span style={{ fontSize: 14, fontWeight: 600, color: '#374151' }}>
              {user.role === 'officer' ? '🏢 Municipal Officer Portal'
                : user.role === 'admin' ? '⚙️ Admin Portal'
                : user.role === 'worker' ? '👷 Worker Portal'
                : '🏠 Citizen Portal'}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ fontSize: 12, color: '#9ca3af' }}>IBM Granite AI Active</span>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#22c55e' }} />
          </div>
        </div>

        {/* Page content */}
        <div className="page-body">
          <Routes>
            {/* Citizen routes */}
            <Route path="/" element={user.role === 'citizen' ? <CitizenHome /> : <Navigate to={`/${user.role}`} replace />} />
            <Route path="/report" element={<ReportComplaint />} />
            <Route path="/my-complaints" element={<MyComplaints />} />
            <Route path="/complaint/:id" element={<ComplaintDetail />} />
            <Route path="/chat" element={<ChatAssistant />} />
            <Route path="/segregation" element={<SegregationGuide />} />

            {/* Officer/Admin routes */}
            <Route path="/officer" element={<OfficerDashboard />} />
            <Route path="/officer/grievances" element={<GrievanceManagement />} />
            <Route path="/officer/wards" element={<WardPerformance />} />
            <Route path="/officer/routes" element={<RouteOptimization />} />
            <Route path="/officer/circular" element={<CircularEconomy />} />

            {/* Admin also gets officer routes above */}
            <Route path="/admin" element={<OfficerDashboard />} />

            {/* Worker routes */}
            <Route path="/worker" element={<WorkerDashboard />} />
            <Route path="/worker/route" element={<RouteOptimization />} />

            {/* Fallback: redirect to appropriate home */}
            <Route path="*" element={
              <Navigate to={user.role === 'officer' || user.role === 'admin' ? '/officer' : user.role === 'worker' ? '/worker' : '/'} replace />
            } />
          </Routes>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}
