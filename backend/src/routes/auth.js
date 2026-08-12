// =============================================================
// AUTH ROUTES – Login/Register
// =============================================================

const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { getDb } = require('../agents/agentOrchestrator');

const sign = (payload) =>
  jwt.sign(payload, process.env.JWT_SECRET || 'dev-secret', { expiresIn: '24h' });

// POST /api/auth/login
router.post('/login', (req, res) => {
  const { email, password, role } = req.body;
  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password are required' });
  }

  const store = getDb();
  // Check officers/admins/workers
  let user = store.users.find(u => u.email === email);
  if (user) {
    if (user.password !== password) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
    const token = sign({ userId: user.userId, email: user.email, role: user.role, name: user.name, wardId: user.wardId });
    return res.json({ success: true, token, user: { ...user, password: undefined } });
  }

  // Check citizens
  const citizen = store.citizens.find(c => c.email === email);
  if (citizen) {
    if (citizen.password !== password) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
    const token = sign({ userId: citizen.citizenId, email: citizen.email, role: 'citizen', name: citizen.name, wardId: citizen.wardId });
    return res.json({ success: true, token, user: { ...citizen, password: undefined } });
  }

  return res.status(401).json({ success: false, message: 'Invalid credentials' });
});

// POST /api/auth/register (citizen registration)
router.post('/register', (req, res) => {
  const { name, email, phone, password, wardId, address, language } = req.body;
  if (!name || !email || !password || !wardId) {
    return res.status(400).json({ success: false, message: 'Name, email, password and ward are required' });
  }
  const store = getDb();
  if (store.citizens.find(c => c.email === email) || store.users.find(u => u.email === email)) {
    return res.status(409).json({ success: false, message: 'Email already registered' });
  }
  const citizen = {
    citizenId: 'C' + Date.now().toString().slice(-6),
    name, email, phone: phone || '', password,
    wardId, address: address || '', language: language || 'English',
    role: 'citizen', segregationScore: 50,
  };
  store.citizens.push(citizen);
  const token = sign({ userId: citizen.citizenId, email, role: 'citizen', name, wardId });
  res.status(201).json({ success: true, token, user: { ...citizen, password: undefined } });
});

// GET /api/auth/demo-accounts (for hackathon demo)
router.get('/demo-accounts', (req, res) => {
  res.json({
    success: true,
    accounts: [
      { email: 'meena@example.com', password: 'citizen123', role: 'citizen', name: 'Meena Patel (Ward 3)' },
      { email: 'rajesh@example.com', password: 'citizen123', role: 'citizen', name: 'Rajesh Shah (Ward 1)' },
      { email: 'fatima@example.com', password: 'citizen123', role: 'citizen', name: 'Fatima Sheikh (Ward 5)' },
      { email: 'officer@amcgov.in', password: 'officer123', role: 'officer', name: 'Officer Anand Desai' },
      { email: 'admin@amcgov.in', password: 'admin123', role: 'admin', name: 'Admin Priya Sharma' },
      { email: 'worker@amcgov.in', password: 'worker123', role: 'worker', name: 'Worker Ramesh Patel' },
    ]
  });
});

module.exports = router;
