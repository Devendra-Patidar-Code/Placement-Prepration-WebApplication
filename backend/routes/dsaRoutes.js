/**
 * MediCaps HireReady - DSA Preparation Routes
 */

const express = require('express');
const router = express.Router();
const dsaController = require('../controllers/dsaController');
const { requireAuth, optionalAuth } = require('../middleware/authMiddleware');

router.get('/questions', optionalAuth, dsaController.getQuestions);
router.get('/questions/:idOrSlug', optionalAuth, dsaController.getQuestionDetails);
router.get('/progress', optionalAuth, dsaController.getProgress);

router.post('/mark-solved', requireAuth, dsaController.markSolved);
router.post('/bookmark', requireAuth, dsaController.toggleBookmark);

module.exports = router;
