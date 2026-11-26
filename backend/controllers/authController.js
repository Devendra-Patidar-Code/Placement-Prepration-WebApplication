/**
 * MediCaps HireReady - Authentication Controller
 */

const bcrypt = require('bcryptjs');
const { query } = require('../config/db');
const { generateToken } = require('../config/jwt');

// Signup
async function signup(req, res, next) {
  try {
    const {
      name,
      email,
      mobile,
      enrollment_no,
      branch,
      year,
      semester,
      section,
      password
    } = req.body;

    // Check duplicate email
    const existingEmail = await query('SELECT id FROM users WHERE email = ?', [email.toLowerCase().trim()]);
    if (existingEmail && existingEmail.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email address already exists. Please login.'
      });
    }

    // Check duplicate enrollment number
    const existingEnroll = await query('SELECT id FROM users WHERE enrollment_no = ?', [enrollment_no.trim()]);
    if (existingEnroll && existingEnroll.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'An account with this enrollment number is already registered.'
      });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Insert user
    const result = await query(
      `INSERT INTO users (name, email, mobile, enrollment_no, branch, year, semester, section, password, role)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'student')`,
      [
        name.trim(),
        email.toLowerCase().trim(),
        mobile.trim(),
        enrollment_no.trim(),
        branch.trim(),
        parseInt(year, 10),
        parseInt(semester, 10),
        section.trim().toUpperCase(),
        hashedPassword
      ]
    );

    const userId = result.insertId;

    // Create default profile
    await query(
      `INSERT INTO user_profiles (user_id, bio, skills)
       VALUES (?, ?, ?)`,
      [
        userId,
        `${branch} student at Medi-Caps University preparing for campus placements.`,
        'C++, Java, Problem Solving, Web Basics'
      ]
    );

    // Initialize streak record
    await query(
      `INSERT INTO user_streaks (user_id, current_streak, longest_streak, last_active_date, total_active_days, points)
       VALUES (?, 1, 1, CURRENT_DATE(), 1, 50)`,
      [userId]
    );

    // Log activity
    await query(
      `INSERT INTO user_activities (user_id, activity_type, description)
       VALUES (?, 'signup', 'Joined MediCaps HireReady placement platform')`,
      [userId]
    );

    // Generate token
    const token = generateToken({
      id: userId,
      email: email.toLowerCase().trim(),
      name: name.trim(),
      role: 'student'
    });

    res.status(201).json({
      success: true,
      message: 'Registration successful! Welcome to MediCaps HireReady.',
      token,
      user: {
        id: userId,
        name: name.trim(),
        email: email.toLowerCase().trim(),
        mobile: mobile.trim(),
        enrollment_no: enrollment_no.trim(),
        branch: branch.trim(),
        year: parseInt(year, 10),
        semester: parseInt(semester, 10),
        section: section.trim().toUpperCase(),
        role: 'student'
      }
    });
  } catch (error) {
    next(error);
  }
}

// Login
async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const cleanEmail = email.toLowerCase().trim();

    const users = await query(
      `SELECT u.*, s.current_streak, s.points, s.last_active_date
       FROM users u
       LEFT JOIN user_streaks s ON u.id = s.user_id
       WHERE u.email = ?`,
      [cleanEmail]
    );

    if (!users || users.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    const user = users[0];
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    // Maintain daily streak logic
    try {
      const today = new Date().toISOString().slice(0, 10);
      const lastActive = user.last_active_date ? new Date(user.last_active_date).toISOString().slice(0, 10) : null;

      if (!lastActive) {
        await query(
          'INSERT INTO user_streaks (user_id, current_streak, longest_streak, last_active_date, total_active_days, points) VALUES (?, 1, 1, CURRENT_DATE(), 1, 20) ON DUPLICATE KEY UPDATE current_streak = 1, last_active_date = CURRENT_DATE()',
          [user.id]
        );
      } else if (lastActive !== today) {
        const lastDate = new Date(lastActive);
        const currDate = new Date(today);
        const diffDays = Math.round((currDate - lastDate) / (1000 * 60 * 60 * 24));

        if (diffDays === 1) {
          // Consecutive day streak!
          await query(
            `UPDATE user_streaks 
             SET current_streak = current_streak + 1,
                 longest_streak = GREATEST(longest_streak, current_streak + 1),
                 last_active_date = CURRENT_DATE(),
                 total_active_days = total_active_days + 1,
                 points = points + 15
             WHERE user_id = ?`,
            [user.id]
          );
        } else if (diffDays > 1) {
          // Streak broken, reset to 1
          await query(
            `UPDATE user_streaks 
             SET current_streak = 1,
                 last_active_date = CURRENT_DATE(),
                 total_active_days = total_active_days + 1,
                 points = points + 5
             WHERE user_id = ?`,
            [user.id]
          );
        }
      }
    } catch (streakErr) {
      console.warn('Streak update warning:', streakErr.message);
    }

    const token = generateToken({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role
    });

    res.json({
      success: true,
      message: 'Signed in successfully.',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        enrollment_no: user.enrollment_no,
        branch: user.branch,
        year: user.year,
        semester: user.semester,
        section: user.section,
        role: user.role,
        current_streak: user.current_streak || 1,
        points: user.points || 50
      }
    });
  } catch (error) {
    next(error);
  }
}

// Current User Details
async function getMe(req, res, next) {
  try {
    const users = await query(
      `SELECT u.id, u.name, u.email, u.mobile, u.enrollment_no, u.branch, u.year, u.semester, u.section, u.role, u.avatar, u.created_at,
              p.bio, p.cgpa, p.tenth_percent, p.twelfth_percent, p.github_url, p.linkedin_url, p.portfolio_url, p.skills, p.preferred_roles,
              s.current_streak, s.longest_streak, s.points, s.total_active_days
       FROM users u
       LEFT JOIN user_profiles p ON u.id = p.user_id
       LEFT JOIN user_streaks s ON u.id = s.user_id
       WHERE u.id = ?`,
      [req.user.id]
    );

    if (!users || users.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User profile not found.'
      });
    }

    res.json({
      success: true,
      user: users[0]
    });
  } catch (error) {
    next(error);
  }
}

// Forgot Password Workflow
async function forgotPassword(req, res, next) {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: 'Please provide your registered email.' });
    }

    const users = await query('SELECT id, name, email FROM users WHERE email = ?', [email.toLowerCase().trim()]);
    if (!users || users.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No student account found with this email address.'
      });
    }

    // In production, an email token with expiration is dispatched.
    // For local evaluation, return success and a reset token.
    const resetToken = generateToken({ id: users[0].id, type: 'reset' });

    res.json({
      success: true,
      message: 'Password reset instructions have been generated. You may now set a new password.',
      resetToken
    });
  } catch (error) {
    next(error);
  }
}

// Reset Password
async function resetPassword(req, res, next) {
  try {
    const { token, newPassword, confirmPassword } = req.body;
    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 6 characters long.'
      });
    }
    if (confirmPassword && newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'Password confirmation does not match.'
      });
    }

    let userId = null;
    if (req.user) {
      userId = req.user.id;
    } else if (token) {
      const { verifyToken } = require('../config/jwt');
      const decoded = verifyToken(token);
      if (!decoded) {
        return res.status(400).json({ success: false, message: 'Reset link is invalid or has expired.' });
      }
      userId = decoded.id;
    } else {
      return res.status(400).json({ success: false, message: 'Authorization token required to reset password.' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    await query('UPDATE users SET password = ? WHERE id = ?', [hashedPassword, userId]);

    res.json({
      success: true,
      message: 'Your password has been successfully reset. You may now login.'
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  signup,
  login,
  getMe,
  forgotPassword,
  resetPassword
};
