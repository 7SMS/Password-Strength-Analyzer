'use strict';

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const axios = require('axios');

const app = express();
const PORT = process.env.PORT || 3001;

// Security headers
app.use(helmet());

// CORS — allow frontend
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  methods: ['GET'],
}));

// Rate limiting — HIBP proxy endpoint
const hibpLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  message: { error: 'Too many requests — please wait before checking again.' },
  standardHeaders: true,
  legacyHeaders: false,
});

// HIBP k-anonymity proxy
// Receives first 5 chars of SHA-1 hash — never the full hash or password
app.get('/api/breach/:prefix', hibpLimiter, async (req, res) => {
  const { prefix } = req.params;

  if (!/^[A-F0-9]{5}$/i.test(prefix)) {
    return res.status(400).json({ error: 'Invalid hash prefix format' });
  }

  try {
    const response = await axios.get(`https://api.pwnedpasswords.com/range/${prefix.toUpperCase()}`, {
      headers: {
        'User-Agent': 'CipherGuard-Password-Analyzer/1.0',
        'Add-Padding': 'true',
      },
      timeout: 5000,
    });
    res.set('Content-Type', 'text/plain');
    res.set('Cache-Control', 'public, max-age=86400');
    return res.send(response.data);
  } catch (err) {
    if (err.response) {
      return res.status(err.response.status).json({ error: 'HIBP API error' });
    }
    return res.status(503).json({ error: 'Breach database temporarily unavailable' });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'CipherGuard API', version: '1.0.0' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

app.listen(PORT, () => {
  console.log(`\n  ╔══════════════════════════════════╗`);
  console.log(`  ║  CipherGuard API  v1.0.0         ║`);
  console.log(`  ║  http://localhost:${PORT}           ║`);
  console.log(`  ║  Developed by 7SM                ║`);
  console.log(`  ╚══════════════════════════════════╝\n`);
});
