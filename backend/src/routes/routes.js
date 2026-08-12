// =============================================================
// ROUTES ROUTES (Collection Route Optimization)
// =============================================================

const express = require('express');
const router = express.Router();
const { authMiddleware, requireRole } = require('../middleware/auth');
const { getDb, routeOptimizationAgent } = require('../agents/agentOrchestrator');

// GET /api/routes – Get all route recommendations
router.get('/', authMiddleware, (req, res) => {
  const store = getDb();
  res.json({ success: true, routes: store.routeRecommendations });
});

// POST /api/routes/optimize/:vehicleId – Generate optimized route for a vehicle
router.post('/optimize/:vehicleId', authMiddleware, requireRole('officer', 'admin', 'worker'), async (req, res) => {
  try {
    const route = await routeOptimizationAgent.generateOptimizedRoute(req.params.vehicleId);
    if (!route) return res.status(404).json({ success: false, message: 'Vehicle not found' });
    res.json({ success: true, route });
  } catch (err) {
    console.error('[POST /routes/optimize]', err);
    res.status(500).json({ success: false, message: 'Route optimization failed' });
  }
});

// GET /api/routes/:vehicleId
router.get('/:vehicleId', authMiddleware, (req, res) => {
  const store = getDb();
  const route = store.routeRecommendations.find(r => r.vehicleId === req.params.vehicleId);
  if (!route) return res.status(404).json({ success: false, message: 'No route found for this vehicle' });
  res.json({ success: true, route });
});

// PATCH /api/routes/collection/:collectionId/complete – Mark collection as completed
router.patch('/collection/:collectionId/complete', authMiddleware, requireRole('worker', 'officer', 'admin'), (req, res) => {
  const store = getDb();
  const col = store.collections.find(c => c.collectionId === req.params.collectionId);
  if (!col) return res.status(404).json({ success: false, message: 'Collection record not found' });
  col.status = 'completed';
  col.wetWaste = req.body.wetWaste || 0;
  col.dryWaste = req.body.dryWaste || 0;
  col.hazardousWaste = req.body.hazardousWaste || 0;
  col.totalWaste = col.wetWaste + col.dryWaste + col.hazardousWaste;
  col.vehicleId = req.body.vehicleId || col.vehicleId;
  col.completedAt = new Date().toISOString();
  res.json({ success: true, collection: col });
});

module.exports = router;
