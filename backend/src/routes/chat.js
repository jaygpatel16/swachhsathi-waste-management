// =============================================================
// AI CHAT / WASTE ASSISTANT ROUTE
// =============================================================

const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth');
const granite = require('../agents/graniteService');

// Conversation history store (in-memory per session)
const conversations = {};

// POST /api/chat
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { message, language } = req.body;
    const userId = req.user.userId;

    if (!message || !message.trim()) {
      return res.status(400).json({ success: false, message: 'Message is required' });
    }

    // Initialize conversation
    if (!conversations[userId]) conversations[userId] = [];
    conversations[userId].push({ role: 'user', content: message, timestamp: new Date().toISOString() });

    // Keep last 6 messages for context
    const context = conversations[userId]
      .slice(-6)
      .map(m => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`)
      .join('\n');

    const lang = language || req.user.language || 'English';
    const response = await granite.answerWasteQuery(message, lang, context);

    conversations[userId].push({ role: 'assistant', content: response, timestamp: new Date().toISOString() });

    res.json({
      success: true,
      message: response,
      timestamp: new Date().toISOString(),
      language: lang,
    });
  } catch (err) {
    console.error('[POST /chat]', err);
    res.status(500).json({ success: false, message: 'Chat service temporarily unavailable' });
  }
});

// GET /api/chat/history
router.get('/history', authMiddleware, (req, res) => {
  const history = conversations[req.user.userId] || [];
  res.json({ success: true, history: history.slice(-20) });
});

// DELETE /api/chat/clear
router.delete('/clear', authMiddleware, (req, res) => {
  delete conversations[req.user.userId];
  res.json({ success: true, message: 'Conversation cleared' });
});

// GET /api/chat/suggestions – Context-aware quick questions
router.get('/suggestions', authMiddleware, (req, res) => {
  res.json({
    success: true,
    suggestions: [
      'Where should I put vegetable waste?',
      'How do I segregate plastic?',
      'When is garbage collected in my area?',
      'How do I report a missed collection?',
      'What is wet waste?',
      'How to dispose of old medicines?',
      'What is hazardous waste?',
      'How can I reduce waste at home?',
    ],
  });
});

module.exports = router;
