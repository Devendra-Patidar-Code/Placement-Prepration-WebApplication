/**
 * MediCaps HireReady - Resume Routes
 */

const express = require('express');
const router = express.Router();
const resumeController = require('../controllers/resumeController');
const { requireAuth } = require('../middleware/authMiddleware');

router.use(requireAuth);
router.get('/', resumeController.getResume);
router.post('/save', resumeController.saveResume);
router.post('/ai-review', resumeController.reviewResumeWithAI);

module.exports = router;
