/**
 * MediCaps HireReady - AI Mock Interview Routes
 */

const express = require('express');
const router = express.Router();
const interviewController = require('../controllers/interviewController');
const { requireAuth } = require('../middleware/authMiddleware');

router.get('/topics', interviewController.getTopics);

router.use(requireAuth);
router.post('/start', interviewController.startSession);
router.post('/submit-answer', interviewController.submitAnswer);
router.get('/session/:sessionId', interviewController.getSessionDetails);
router.get('/history', interviewController.getUserSessions);

module.exports = router;
