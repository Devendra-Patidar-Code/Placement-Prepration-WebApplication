/**
 * MediCaps HireReady - Aptitude Preparation Routes
 */

const express = require('express');
const router = express.Router();
const aptitudeController = require('../controllers/aptitudeController');
const { requireAuth, optionalAuth } = require('../middleware/authMiddleware');

router.get('/categories', aptitudeController.getCategories);
router.post('/generate-test', aptitudeController.generateTest);
router.post('/submit-test', optionalAuth, aptitudeController.submitTest);

router.get('/history', requireAuth, aptitudeController.getTestHistory);
router.get('/attempt/:attemptId', requireAuth, aptitudeController.getAttemptDetails);

module.exports = router;
