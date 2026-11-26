/**
 * MediCaps HireReady - Daily Challenges, Streaks & Leaderboard Controller
 */

const { query } = require('../config/db');

// Get Today's Daily Challenge
async function getTodayChallenge(req, res, next) {
  try {
    const userId = req.user ? req.user.id : null;

    // Check if daily challenge exists for CURRENT_DATE()
    let challenges = await query(`
      SELECT c.*,
             d.title as dsa_title, d.slug as dsa_slug, d.difficulty as dsa_difficulty, d.category as dsa_category,
             a.question_text as apt_question, a.category as apt_category, a.difficulty as apt_difficulty
      FROM daily_challenges c
      LEFT JOIN dsa_questions d ON c.dsa_question_id = d.id
      LEFT JOIN aptitude_questions a ON c.aptitude_question_id = a.id
      WHERE c.challenge_date = CURRENT_DATE()
    `);

    // If no challenge specifically seeded for today, pick first available or create today's dynamically
    if (!challenges || challenges.length === 0) {
      challenges = await query(`
        SELECT c.*,
               d.title as dsa_title, d.slug as dsa_slug, d.difficulty as dsa_difficulty, d.category as dsa_category,
               a.question_text as apt_question, a.category as apt_category, a.difficulty as apt_difficulty
        FROM daily_challenges c
        LEFT JOIN dsa_questions d ON c.dsa_question_id = d.id
        LEFT JOIN aptitude_questions a ON c.aptitude_question_id = a.id
        ORDER BY c.id DESC LIMIT 1
      `);
    }

    if (!challenges || challenges.length === 0) {
      return res.status(404).json({ success: false, message: 'No daily challenge available.' });
    }

    const challenge = challenges[0];

    // Check if student completed today's challenge
    let isCompleted = false;
    if (userId) {
      const act = await query(
        `SELECT id FROM user_activities 
         WHERE user_id = ? AND activity_type = 'daily_challenge' AND DATE(created_at) = CURRENT_DATE()`,
        [userId]
      );
      isCompleted = act && act.length > 0;
    }

    res.json({
      success: true,
      challenge: {
        ...challenge,
        isCompleted
      }
    });
  } catch (error) {
    next(error);
  }
}

// Complete today's daily challenge
async function completeDailyChallenge(req, res, next) {
  try {
    const userId = req.user.id;
    const { challengeId } = req.body;

    // Check if already completed today
    const existing = await query(
      `SELECT id FROM user_activities 
       WHERE user_id = ? AND activity_type = 'daily_challenge' AND DATE(created_at) = CURRENT_DATE()`,
      [userId]
    );

    if (existing && existing.length > 0) {
      return res.json({
        success: true,
        message: 'You have already completed today\'s daily challenge! Keep up the streak.',
        pointsEarned: 0
      });
    }

    const points = 30;

    // Award points and update streak
    await query(
      `UPDATE user_streaks 
       SET points = points + ?,
           current_streak = current_streak + 1,
           longest_streak = GREATEST(longest_streak, current_streak + 1),
           last_active_date = CURRENT_DATE(),
           total_active_days = total_active_days + 1
       WHERE user_id = ?`,
      [points, userId]
    );

    // Log user activity
    await query(
      `INSERT INTO user_activities (user_id, activity_type, description, metadata)
       VALUES (?, 'daily_challenge', 'Completed Daily Placement Challenge', ?)`,
      [userId, JSON.stringify({ challengeId, points })]
    );

    // Check 7-day streak achievement: STREAK_7 (id 6)
    const streakRows = await query('SELECT current_streak FROM user_streaks WHERE user_id = ?', [userId]);
    if (streakRows[0]?.current_streak >= 7) {
      try {
        await query('INSERT IGNORE INTO user_achievements (user_id, achievement_id) VALUES (?, 6)', [userId]);
      } catch (e) {}
    }

    res.json({
      success: true,
      message: `Daily challenge completed! +${points} points awarded. Streak extended!`,
      pointsEarned: points,
      currentStreak: streakRows[0]?.current_streak || 1
    });
  } catch (error) {
    next(error);
  }
}

// Get user streak details and 30-day activity calendar
async function getUserStreak(req, res, next) {
  try {
    const userId = req.user.id;

    const streakRows = await query('SELECT * FROM user_streaks WHERE user_id = ?', [userId]);
    const streak = streakRows[0] || { current_streak: 1, longest_streak: 1, points: 50, total_active_days: 1 };

    // Get active dates in last 30 days
    const activeDates = await query(`
      SELECT DISTINCT DATE(created_at) as active_date, COUNT(*) as activity_count
      FROM user_activities
      WHERE user_id = ? AND created_at >= DATE_SUB(CURRENT_DATE(), INTERVAL 30 DAY)
      GROUP BY DATE(created_at)
      ORDER BY active_date ASC
    `, [userId]);

    res.json({
      success: true,
      streak,
      activityCalendar: activeDates
    });
  } catch (error) {
    next(error);
  }
}

// Get platform leaderboard
async function getLeaderboard(req, res, next) {
  try {
    const leaderboard = await query(`
      SELECT u.id, u.name, u.branch, u.enrollment_no,
             COALESCE(s.points, 0) as points,
             COALESCE(s.current_streak, 0) as streak,
             (SELECT COUNT(*) FROM dsa_submissions sub WHERE sub.user_id = u.id AND sub.status = 'solved') as dsa_solved,
             (SELECT COUNT(*) FROM aptitude_attempts att WHERE att.user_id = u.id) as aptitude_tests
      FROM users u
      LEFT JOIN user_streaks s ON u.id = s.user_id
      WHERE u.role = 'student'
      ORDER BY s.points DESC, dsa_solved DESC
      LIMIT 10
    `);

    res.json({
      success: true,
      leaderboard
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getTodayChallenge,
  completeDailyChallenge,
  getUserStreak,
  getLeaderboard
};
