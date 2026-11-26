/**
 * MediCaps HireReady - User & Profile Controller
 */

const bcrypt = require('bcryptjs');
const { query } = require('../config/db');

// Update student profile
async function updateProfile(req, res, next) {
  try {
    const userId = req.user.id;
    const {
      name,
      mobile,
      bio,
      cgpa,
      tenth_percent,
      twelfth_percent,
      github_url,
      linkedin_url,
      portfolio_url,
      skills,
      preferred_roles
    } = req.body;

    // Update users basic info if provided
    if (name || mobile) {
      await query(
        'UPDATE users SET name = COALESCE(?, name), mobile = COALESCE(?, mobile) WHERE id = ?',
        [name, mobile, userId]
      );
    }

    // Upsert user_profiles
    await query(
      `INSERT INTO user_profiles (user_id, bio, cgpa, tenth_percent, twelfth_percent, github_url, linkedin_url, portfolio_url, skills, preferred_roles)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         bio = VALUES(bio),
         cgpa = VALUES(cgpa),
         tenth_percent = VALUES(tenth_percent),
         twelfth_percent = VALUES(twelfth_percent),
         github_url = VALUES(github_url),
         linkedin_url = VALUES(linkedin_url),
         portfolio_url = VALUES(portfolio_url),
         skills = VALUES(skills),
         preferred_roles = VALUES(preferred_roles)`,
      [
        userId,
        bio,
        cgpa ? parseFloat(cgpa) : null,
        tenth_percent ? parseFloat(tenth_percent) : null,
        twelfth_percent ? parseFloat(twelfth_percent) : null,
        github_url,
        linkedin_url,
        portfolio_url,
        skills,
        preferred_roles
      ]
    );

    // Log activity
    await query(
      `INSERT INTO user_activities (user_id, activity_type, description)
       VALUES (?, 'profile_update', 'Updated placement profile details and skills')`,
      [userId]
    );

    res.json({
      success: true,
      message: 'Profile updated successfully.'
    });
  } catch (error) {
    next(error);
  }
}

// Change Password
async function changePassword(req, res, next) {
  try {
    const userId = req.user.id;
    const { currentPassword, newPassword, confirmPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: 'Current password and new password are required.' });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({ success: false, message: 'New password and confirmation do not match.' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters long.' });
    }

    const users = await query('SELECT password FROM users WHERE id = ?', [userId]);
    if (!users || users.length === 0) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    const isMatch = await bcrypt.compare(currentPassword, users[0].password);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Current password is incorrect.' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash(newPassword, salt);

    await query('UPDATE users SET password = ? WHERE id = ?', [hashed, userId]);

    res.json({
      success: true,
      message: 'Password changed successfully.'
    });
  } catch (error) {
    next(error);
  }
}

// Get student recent activities
async function getUserActivities(req, res, next) {
  try {
    const userId = req.user.id;
    const activities = await query(
      `SELECT id, activity_type, description, metadata, created_at
       FROM user_activities
       WHERE user_id = ?
       ORDER BY created_at DESC
       LIMIT 15`,
      [userId]
    );

    res.json({
      success: true,
      activities
    });
  } catch (error) {
    next(error);
  }
}

// Get user achievements
async function getUserAchievements(req, res, next) {
  try {
    const userId = req.user.id;
    const allAchievements = await query('SELECT * FROM achievements ORDER BY id ASC');
    const unlockedRows = await query('SELECT achievement_id, unlocked_at FROM user_achievements WHERE user_id = ?', [userId]);

    const unlockedMap = {};
    unlockedRows.forEach(row => {
      unlockedMap[row.achievement_id] = row.unlocked_at;
    });

    const list = allAchievements.map(ach => ({
      ...ach,
      is_unlocked: !!unlockedMap[ach.id],
      unlocked_at: unlockedMap[ach.id] || null
    }));

    res.json({
      success: true,
      achievements: list
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  updateProfile,
  changePassword,
  getUserActivities,
  getUserAchievements
};
