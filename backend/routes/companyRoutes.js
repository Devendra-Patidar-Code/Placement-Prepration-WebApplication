/**
 * MediCaps HireReady - Company Routes
 */

const express = require('express');
const router = express.Router();
const companyController = require('../controllers/companyController');
const { requireAuth, optionalAuth } = require('../middleware/authMiddleware');

router.get('/', optionalAuth, companyController.getCompanies);
router.get('/:idOrSlug', optionalAuth, companyController.getCompanyDetails);
router.post('/bookmark', requireAuth, companyController.toggleBookmark);

module.exports = router;
