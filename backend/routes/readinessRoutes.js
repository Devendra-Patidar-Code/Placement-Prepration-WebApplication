/**
 * MediCaps HireReady - Readiness Tracker Routes
 */

const express = require('express');
const router = express.Router();
const readinessController = require('../controllers/readinessController');
const { requireAuth } = require('../middleware/authMiddleware');

router.get('/', requireAuth, readinessController.getReadiness);

module.exports = router;
