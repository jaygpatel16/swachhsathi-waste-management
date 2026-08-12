// =============================================================
// GRIEVANCE ROUTES
// =============================================================

const express = require('express');
const router = express.Router();
const { authMiddleware, requireRole } = require('../middleware/auth');
const { getDb, grievanceIntakeAgent, municipalRoutingAgent } = require('../agents/agentOrchestrator');
const granite = require('../agents/graniteService');

// POST /api/grievances – Submit a complaint
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { description, location, category, images, language } = req.body;
    if (!description || description.trim().length < 10) {
      return res.status(400).json({ success: false, message: 'Please provide a meaningful complaint description (at least 10 characters)' });
    }

    const citizenId = req.user.userId;
    const wardId = req.user.wardId;

    const result = await grievanceIntakeAgent.processComplaint({
      description: description.trim(),
      citizenId,
      wardId,
      location: location || req.user.address,
      language: language || req.user.language || 'English',
      images: images || [],
    });

    res.status(201).json({
      success: true,
      message: 'Complaint submitted successfully',
      grievance: result.grievance,
      routing: result.routing,
    });
  } catch (err) {
    console.error('[POST /grievances]', err);
    res.status(500).json({ success: false, message: 'Failed to process complaint. Please try again.' });
  }
});

// GET /api/grievances – Get grievances (filtered by role)
router.get('/', authMiddleware, (req, res) => {
  const store = getDb();
  let grievances = store.grievances;

  if (req.user.role === 'citizen') {
    grievances = grievances.filter(g => g.citizenId === req.user.userId);
  } else if (req.user.role === 'worker') {
    // Workers see grievances for their ward
    grievances = grievances.filter(g => g.wardId === req.user.wardId);
  }
  // Officers and admins see all

  // Filters
  const { status, category, wardId, priority } = req.query;
  if (status) grievances = grievances.filter(g => g.status === status);
  if (category) grievances = grievances.filter(g => g.category === category);
  if (wardId && req.user.role !== 'citizen') grievances = grievances.filter(g => g.wardId === wardId);
  if (priority) grievances = grievances.filter(g => g.priority === priority);

  res.json({ success: true, grievances: grievances.reverse(), total: grievances.length });
});

// POST /api/grievances/ai-analyze – Quick AI analysis (no submission, must be before /:id)
router.post('/ai-analyze', authMiddleware, async (req, res) => {
  try {
    const { description, language } = req.body;
    if (!description) return res.status(400).json({ success: false, message: 'Description required' });
    const classification = await granite.classifyGrievance(description, language || 'English');
    res.json({ success: true, classification });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Analysis failed' });
  }
});

// GET /api/grievances/summary/ai – AI summary for officers (must be before /:id)
router.get('/summary/ai', authMiddleware, requireRole('officer', 'admin'), async (req, res) => {
  try {
    const store = getDb();
    const open = store.grievances.filter(g => g.status !== 'resolved');
    const summary = await granite.summarizeGrievances(open);
    res.json({ success: true, summary, count: open.length });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to generate summary' });
  }
});

// GET /api/grievances/:id
router.get('/:id', authMiddleware, (req, res) => {
  const store = getDb();
  const grievance = store.grievances.find(g => g.grievanceId === req.params.id);
  if (!grievance) return res.status(404).json({ success: false, message: 'Complaint not found' });
  if (req.user.role === 'citizen' && grievance.citizenId !== req.user.userId) {
    return res.status(403).json({ success: false, message: 'Access denied' });
  }
  res.json({ success: true, grievance });
});

// PATCH /api/grievances/:id/status – Update status (officers/admin)
router.patch('/:id/status', authMiddleware, requireRole('officer', 'admin'), async (req, res) => {
  const { status, note } = req.body;
  const validStatuses = ['submitted', 'assigned', 'in_progress', 'resolved', 'rejected', 'escalated'];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ success: false, message: 'Invalid status value' });
  }
  const updated = await municipalRoutingAgent.updateStatus(req.params.id, status, note, req.user.userId);
  if (!updated) return res.status(404).json({ success: false, message: 'Grievance not found' });
  res.json({ success: true, grievance: updated });
});

module.exports = router;
