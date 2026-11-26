/**
 * MediCaps HireReady - Placement Drives Routes
 */

const express = require('express');
const router = express.Router();
const driveController = require('../controllers/driveController');
const { optionalAuth } = require('../middleware/authMiddleware');

router.get('/', optionalAuth, driveController.getDrives);
router.get('/:id', optionalAuth, driveController.getDriveDetails);

module.exports = router;
