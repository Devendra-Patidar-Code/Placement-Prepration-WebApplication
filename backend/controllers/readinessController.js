/**
 * MediCaps HireReady - Placement Readiness Controller
 */

const { calculateStudentReadiness } = require('../services/readinessService');

async function getReadiness(req, res, next) {
  try {
    const userId = req.user.id;
    const readiness = await calculateStudentReadiness(userId);

    res.json({
      success: true,
      readiness
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getReadiness
};
