// =============================================================
// ANALYTICS ROUTES
// =============================================================

const express = require('express');
const router = express.Router();
const { authMiddleware, requireRole } = require('../middleware/auth');
const { getDb, wardAnalyticsAgent } = require('../agents/agentOrchestrator');

// GET /api/analytics/dashboard
router.get('/dashboard', authMiddleware, requireRole('officer', 'admin'), async (req, res) => {
  try {
    const { wardId } = req.query;
    const data = await wardAnalyticsAgent.getDashboardData(wardId || null);
    res.json({ success: true, data });
  } catch (err) {
    console.error('[GET /analytics/dashboard]', err);
    res.status(500).json({ success: false, message: 'Failed to generate dashboard data' });
  }
});

// GET /api/analytics/wards
router.get('/wards', authMiddleware, (req, res) => {
  const store = getDb();
  res.json({ success: true, wards: store.wards });
});

// GET /api/analytics/circular-economy
router.get('/circular-economy', authMiddleware, (req, res) => {
  const store = getDb();
  res.json({ success: true, stats: store.circularEconomyStats });
});

// GET /api/analytics/collections
router.get('/collections', authMiddleware, (req, res) => {
  const store = getDb();
  let cols = store.collections;
  const { wardId, status } = req.query;
  if (wardId) cols = cols.filter(c => c.wardId === wardId);
  if (status) cols = cols.filter(c => c.status === status);
  res.json({ success: true, collections: cols });
});

// GET /api/analytics/vehicles
router.get('/vehicles', authMiddleware, (req, res) => {
  const store = getDb();
  res.json({ success: true, vehicles: store.vehicles });
});

module.exports = router;
