/**
 * MediCaps HireReady - Main Server Application
 * Campus Placement Preparation Platform for Medi-Caps University
 */

require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

// Database connection & test
const { testConnection, isConnected } = require('./backend/config/db');
const { isGeminiConfigured } = require('./backend/config/gemini');

// Middlewares
const { errorHandler, notFound } = require('./backend/middleware/errorHandler');

// Route Handlers
const authRoutes = require('./backend/routes/authRoutes');
const userRoutes = require('./backend/routes/userRoutes');
const dsaRoutes = require('./backend/routes/dsaRoutes');
const aptitudeRoutes = require('./backend/routes/aptitudeRoutes');
const interviewRoutes = require('./backend/routes/interviewRoutes');
const companyRoutes = require('./backend/routes/companyRoutes');
const resumeRoutes = require('./backend/routes/resumeRoutes');
const readinessRoutes = require('./backend/routes/readinessRoutes');
const challengeRoutes = require('./backend/routes/challengeRoutes');
const driveRoutes = require('./backend/routes/driveRoutes');
const adminRoutes = require('./backend/routes/adminRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Security Headers (configured to allow CDNs for icons, fonts, and charts)
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: [
          "'self'",
          "'unsafe-inline'",
          "'unsafe-eval'",
          "https://cdn.jsdelivr.net",
          "https://cdnjs.cloudflare.com",
          "https://unpkg.com"
        ],
        styleSrc: [
          "'self'",
          "'unsafe-inline'",
          "https://fonts.googleapis.com",
          "https://cdnjs.cloudflare.com",
          "https://cdn.jsdelivr.net"
        ],
        fontSrc: [
          "'self'",
          "https://fonts.gstatic.com",
          "https://cdnjs.cloudflare.com"
        ],
        imgSrc: ["'self'", "data:", "https:", "http:"],
        connectSrc: ["'self'", "https://cdn.jsdelivr.net", "http://localhost:*", "ws://localhost:*"]
      }
    },
    crossOriginResourcePolicy: { policy: "cross-origin" }
  })
);

// CORS
app.use(cors());

// Body Parsers
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true, limit: '5mb' }));

// Auth endpoint rate limiter
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // 100 requests per IP
  message: {
    success: false,
    message: 'Too many authentication attempts from this IP. Please try again after 15 minutes.'
  }
});
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/signup', authLimiter);

// Serve Frontend Static Assets
app.use(express.static(path.join(__dirname, 'frontend')));

// Health Check API
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    platform: 'MediCaps HireReady',
    tagline: 'Prepare Today. Get Placed Tomorrow.',
    timestamp: new Date().toISOString(),
    status: 'operational',
    database_connected: isConnected(),
    gemini_ai_configured: isGeminiConfigured()
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);
app.use('/api/dsa', dsaRoutes);
app.use('/api/aptitude', aptitudeRoutes);
app.use('/api/interview', interviewRoutes);
app.use('/api/companies', companyRoutes);
app.use('/api/resume', resumeRoutes);
app.use('/api/readiness', readinessRoutes);
app.use('/api/challenges', challengeRoutes);
app.use('/api/drives', driveRoutes);
app.use('/api/admin', adminRoutes);

// API 404 handler
app.use('/api/*', notFound);

// SPA/Frontend Fallback for direct page navigations
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'frontend', 'index.html'));
});

// Central Error Handler
app.use(errorHandler);

// Start Server
app.listen(PORT, async () => {
  console.log('==================================================');
  console.log(`🚀 MediCaps HireReady Server running on port ${PORT}`);
  console.log(`🌐 Local URL: http://localhost:${PORT}`);
  console.log('==================================================');
  
  // Test MySQL connection on boot
  await testConnection();
});

module.exports = app;
