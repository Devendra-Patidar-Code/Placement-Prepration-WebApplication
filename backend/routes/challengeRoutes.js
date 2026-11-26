/**
 * MediCaps HireReady - Daily Challenges & Streaks Routes
 */

const express = require('express');
const router = express.Router();
const challengeController = require('../controllers/challengeController');
const { requireAuth, optionalAuth } = require('../middleware/authMiddleware');

router.get('/today', optionalAuth, challengeController.getTodayChallenge);
router.get('/leaderboard', challengeController.getLeaderboard);

router.post('/complete', requireAuth, challengeController.completeDailyChallenge);
router.get('/my-streak', requireAuth, challengeController.getUserStreak);

module.exports = router;
