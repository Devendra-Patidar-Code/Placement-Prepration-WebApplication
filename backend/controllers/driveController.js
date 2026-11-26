/**
 * MediCaps HireReady - Placement Drives Controller
 */

const { query } = require('../config/db');

// List upcoming and active drives
async function getDrives(req, res, next) {
  try {
    const drives = await query(`
      SELECT * FROM placement_drives
      ORDER BY drive_date ASC
    `);

    res.json({
      success: true,
      count: drives.length,
      drives
    });
  } catch (error) {
    next(error);
  }
}

// Get single drive details
async function getDriveDetails(req, res, next) {
  try {
    const { id } = req.params;
    const drives = await query('SELECT * FROM placement_drives WHERE id = ?', [id]);

    if (!drives || drives.length === 0) {
      return res.status(404).json({ success: false, message: 'Placement drive not found.' });
    }

    res.json({
      success: true,
      drive: drives[0]
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getDrives,
  getDriveDetails
};
