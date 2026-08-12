// =============================================================
// MAIN SERVER – Municipal Solid Waste Management Platform
// =============================================================

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const app = express();
const PORT = process.env.PORT || 5000;

// ── Middleware ─────────────────────────────────────────────
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

// ── Initialize DB with sample data ────────────────────────
const sampleData = require('./data/sampleData');
const { setDb } = require('./agents/agentOrchestrator');

// Clone sample data so in-memory store is mutable
const store = {
  wards: JSON.parse(JSON.stringify(sampleData.wards)),
  vehicles: JSON.parse(JSON.stringify(sampleData.vehicles)),
  departments: JSON.parse(JSON.stringify(sampleData.departments)),
  citizens: JSON.parse(JSON.stringify(sampleData.citizens)),
  users: JSON.parse(JSON.stringify(sampleData.users)),
  collections: JSON.parse(JSON.stringify(sampleData.collections)),
  grievances: JSON.parse(JSON.stringify(sampleData.grievances)),
  segregationRecords: JSON.parse(JSON.stringify(sampleData.segregationRecords)),
  routeRecommendations: JSON.parse(JSON.stringify(sampleData.routeRecommendations)),
  circularEconomyStats: JSON.parse(JSON.stringify(sampleData.circularEconomyStats)),
  notifications: JSON.parse(JSON.stringify(sampleData.notifications)),
};
setDb(store);

console.log(`[Server] In-memory store initialized with ${store.grievances.length} grievances, ${store.wards.length} wards, ${store.vehicles.length} vehicles`);

// ── Routes ─────────────────────────────────────────────────
const authRoutes = require('./routes/auth');
const grievanceRoutes = require('./routes/grievances');
const analyticsRoutes = require('./routes/analytics');
const routeRoutes = require('./routes/routes');
const segregationRoutes = require('./routes/segregation');
const chatRoutes = require('./routes/chat');

app.use('/api/auth', authRoutes);
app.use('/api/grievances', grievanceRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/routes', routeRoutes);
app.use('/api/segregation', segregationRoutes);
app.use('/api/chat', chatRoutes);

// ── Additional API endpoints ───────────────────────────────

// GET /api/notifications
app.get('/api/notifications', (req, res) => {
  res.json({ success: true, notifications: store.notifications });
});

// GET /api/wards
app.get('/api/wards', (req, res) => {
  res.json({ success: true, wards: store.wards });
});

// GET /api/departments
app.get('/api/departments', (req, res) => {
  res.json({ success: true, departments: store.departments });
});

// GET /api/citizens/:id (citizen profile)
app.get('/api/citizens/:id', (req, res) => {
  const citizen = store.citizens.find(c => c.citizenId === req.params.id);
  if (!citizen) return res.status(404).json({ success: false, message: 'Citizen not found' });
  res.json({ success: true, citizen: { ...citizen, password: undefined } });
});

// GET /api/health
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    services: {
      graniteConfigured: !!(process.env.IBM_WATSON_API_KEY && process.env.IBM_WATSON_PROJECT_ID),
      dataStore: 'in-memory',
      agents: ['GrievanceIntakeAgent', 'MunicipalRoutingAgent', 'RouteOptimizationAgent', 'SegregationComplianceAgent', 'WardAnalyticsAgent'],
    },
  });
});

// ── 404 handler ────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.method} ${req.path} not found` });
});

// ── Error handler ──────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('[Unhandled Error]', err);
  res.status(500).json({ success: false, message: 'Internal server error' });
});

// ── Start ──────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🌿 Municipal Waste Management Platform API running on port ${PORT}`);
  console.log(`   Health check: http://localhost:${PORT}/api/health`);
  console.log(`   Demo accounts: http://localhost:${PORT}/api/auth/demo-accounts\n`);
});

module.exports = app;
