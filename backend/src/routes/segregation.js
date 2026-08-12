// =============================================================
// SEGREGATION ROUTES
// =============================================================

const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth');
const { getDb, segregationComplianceAgent } = require('../agents/agentOrchestrator');

// POST /api/segregation/record – Submit segregation check
router.post('/record', authMiddleware, async (req, res) => {
  try {
    const { wetCompliance, dryCompliance, hazardousCompliance, notes } = req.body;
    const record = await segregationComplianceAgent.recordCompliance({
      citizenId: req.user.userId,
      wardId: req.user.wardId,
      wetCompliance: !!wetCompliance,
      dryCompliance: !!dryCompliance,
      hazardousCompliance: !!hazardousCompliance,
      notes,
    });
    res.status(201).json({ success: true, record });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to record compliance' });
  }
});

// GET /api/segregation/records – Get records
router.get('/records', authMiddleware, (req, res) => {
  const store = getDb();
  let records = store.segregationRecords;
  if (req.user.role === 'citizen') {
    records = records.filter(r => r.citizenId === req.user.userId);
  }
  const { wardId } = req.query;
  if (wardId && req.user.role !== 'citizen') {
    records = records.filter(r => r.wardId === wardId);
  }
  res.json({ success: true, records: records.reverse() });
});

// GET /api/segregation/ward/:wardId – Ward compliance report
router.get('/ward/:wardId', authMiddleware, (req, res) => {
  const report = segregationComplianceAgent.getWardComplianceReport(req.params.wardId);
  if (!report) return res.status(404).json({ success: false, message: 'Ward not found' });
  res.json({ success: true, report });
});

// GET /api/segregation/nudge – Get personalized nudge
router.get('/nudge', authMiddleware, async (req, res) => {
  try {
    const nudge = await segregationComplianceAgent.generateNudge(req.user.userId);
    res.json({ success: true, nudge: nudge || 'Please segregate your waste into wet, dry, and hazardous categories.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to generate nudge' });
  }
});

module.exports = router;
