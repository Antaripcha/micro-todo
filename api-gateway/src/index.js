require('dotenv').config();
const express = require('express');
const morgan = require('morgan');
const { createProxyMiddleware } = require('http-proxy-middleware');

const app = express();
const PORT = process.env.PORT || 3000;

const AUTH_SERVICE_URL = process.env.AUTH_SERVICE_URL || 'http://localhost:3001';
const TODO_SERVICE_URL = process.env.TODO_SERVICE_URL || 'http://localhost:3002';

// ── Logger ────────────────────────────────────────────────────────────────────
app.use(morgan('dev'));

// ── Health check ──────────────────────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    service: 'api-gateway',
    status: 'running',
    upstreams: {
      authService: AUTH_SERVICE_URL,
      todoService: TODO_SERVICE_URL,
    },
  });
});

// ── Proxy: Auth Service ───────────────────────────────────────────────────────
app.use(
  '/api/auth',
  createProxyMiddleware({
    target: AUTH_SERVICE_URL,
    changeOrigin: true,
    on: {
      error: (err, req, res) => {
        console.error('[Gateway] Auth service error:', err.message);
        res.status(503).json({
          success: false,
          message: 'Auth service is unavailable. Please try again later.',
        });
      },
    },
  })
);

// ── Proxy: Todo Service ───────────────────────────────────────────────────────
app.use(
  '/api/todos',
  createProxyMiddleware({
    target: TODO_SERVICE_URL,
    changeOrigin: true,
    on: {
      error: (err, req, res) => {
        console.error('[Gateway] Todo service error:', err.message);
        res.status(503).json({
          success: false,
          message: 'Todo service is unavailable. Please try again later.',
        });
      },
    },
  })
);

// ── 404 fallback ──────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found on this gateway`,
  });
});

// ── Start ─────────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`[API Gateway] Running on port ${PORT}`);
  console.log(`[API Gateway] → Auth Service : ${AUTH_SERVICE_URL}`);
  console.log(`[API Gateway] → Todo Service : ${TODO_SERVICE_URL}`);
});

module.exports = app;
