/**
 * MediCaps HireReady - User & Profile Routes
 */

const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { requireAuth } = require('../middleware/authMiddleware');

router.use(requireAuth);

router.put('/profile', userController.updateProfile);
router.post('/change-password', userController.changePassword);
router.get('/activities', userController.getUserActivities);
router.get('/achievements', userController.getUserAchievements);

module.exports = router;
