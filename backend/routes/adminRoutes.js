/**
 * MediCaps HireReady - Admin Management Routes
 */

const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { requireAuth } = require('../middleware/authMiddleware');
const { requireAdmin } = require('../middleware/adminMiddleware');

// All admin routes require valid authentication & admin role
router.use(requireAuth, requireAdmin);

router.get('/stats', adminController.getAdminStats);
router.get('/students', adminController.getStudents);
router.delete('/students/:id', adminController.deleteStudent);

// DSA Questions
router.post('/dsa', adminController.createDsaQuestion);
router.put('/dsa/:id', adminController.updateDsaQuestion);
router.delete('/dsa/:id', adminController.deleteDsaQuestion);

// Aptitude Questions
router.post('/aptitude', adminController.createAptitudeQuestion);
router.delete('/aptitude/:id', adminController.deleteAptitudeQuestion);

// Companies
router.post('/companies', adminController.createCompany);
router.delete('/companies/:id', adminController.deleteCompany);

// Placement Drives
router.post('/drives', adminController.createDrive);
router.delete('/drives/:id', adminController.deleteDrive);

// Platform logs
router.get('/logs', adminController.getActivityLogs);

module.exports = router;
