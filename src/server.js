/**
 * server.js — Express Application Entry Point
 * ─────────────────────────────────────────────────────────────────────────────
 * Production-ready Express server with security headers, rate limiting,
 * structured logging, CORS, and graceful error handling.
 * ─────────────────────────────────────────────────────────────────────────────
 */

require('dotenv').config();

const express  = require('express');
const helmet   = require('helmet');
const cors     = require('cors');
const morgan   = require('morgan');
const rateLimit = require('express-rate-limit');
const path     = require('path');
const fs       = require('fs');

const routes = require('./routes');

// ──────────────────────────────────────────────────────────────────────────────
// App Initialisation
// ──────────────────────────────────────────────────────────────────────────────

const app = express();
const PORT = process.env.PORT || 3000;

// ── Ensure required directories exist ──
['uploads', 'outputs'].forEach(dir => {
  const fullPath = path.resolve(__dirname, '..', dir);
  if (!fs.existsSync(fullPath)) fs.mkdirSync(fullPath, { recursive: true });
});

// ──────────────────────────────────────────────────────────────────────────────
// Middleware Stack
// ──────────────────────────────────────────────────────────────────────────────

// Security headers (relaxed for local dev)
app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false,
}));

// CORS — allow all origins in development
app.use(cors());

// Request logging
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// Rate limiting — 100 requests per 15 minutes per IP
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests', message: 'Please try again later.' },
});
app.use('/api', limiter);

// Body parsing
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));

// ──────────────────────────────────────────────────────────────────────────────
// Static Files
// ──────────────────────────────────────────────────────────────────────────────

app.use(express.static(path.join(__dirname, '..', 'public')));
app.use('/outputs', express.static(path.join(__dirname, '..', 'outputs')));

// ──────────────────────────────────────────────────────────────────────────────
// Routes
// ──────────────────────────────────────────────────────────────────────────────

app.use('/api', routes);

// Health check also at root /health for convenience
app.use('/health', (_req, res) => {
  res.status(200).json({
    status: 'healthy',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

// ──────────────────────────────────────────────────────────────────────────────
// 404 Handler
// ──────────────────────────────────────────────────────────────────────────────

app.use((_req, res) => {
  res.status(404).json({
    error: 'Not Found',
    message: 'The requested resource does not exist.',
  });
});

// ──────────────────────────────────────────────────────────────────────────────
// Global Error Handler
// ──────────────────────────────────────────────────────────────────────────────

app.use((err, _req, res, _next) => {
  console.error('[ERROR]', err.stack || err.message);
  res.status(err.status || 500).json({
    error: 'Internal Server Error',
    message: process.env.NODE_ENV === 'production'
      ? 'Something went wrong.'
      : err.message,
  });
});

// ──────────────────────────────────────────────────────────────────────────────
// Server Start
// ──────────────────────────────────────────────────────────────────────────────

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`\n  🚀  AI Resume Builder running on http://localhost:${PORT}`);
    console.log(`  📄  API Docs:  http://localhost:${PORT}/api/resume/templates`);
    console.log(`  ❤️   Health:   http://localhost:${PORT}/health\n`);
  });
}

// Export for testing
module.exports = app;
