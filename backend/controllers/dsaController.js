/**
 * MediCaps HireReady - DSA Module Controller
 */

const { query } = require('../config/db');

// Get all questions with filters
async function getQuestions(req, res, next) {
  try {
    const userId = req.user ? req.user.id : null;
    const { category, difficulty, company, search } = req.query;

    let sql = `
      SELECT q.id, q.title, q.slug, q.category, q.difficulty, q.company_tags,
             ${userId ? 'CASE WHEN s.id IS NOT NULL THEN 1 ELSE 0 END AS is_solved,' : '0 AS is_solved,'}
             ${userId ? 'CASE WHEN b.id IS NOT NULL THEN 1 ELSE 0 END AS is_bookmarked' : '0 AS is_bookmarked'}
      FROM dsa_questions q
    `;

    const joins = [];
    if (userId) {
      joins.push(`LEFT JOIN dsa_submissions s ON q.id = s.question_id AND s.user_id = ${parseInt(userId, 10)} AND s.status = 'solved'`);
      joins.push(`LEFT JOIN bookmarks b ON q.id = b.item_id AND b.item_type = 'dsa' AND b.user_id = ${parseInt(userId, 10)}`);
    }

    if (joins.length > 0) {
      sql += ' ' + joins.join(' ');
    }

    const conditions = [];
    const params = [];

    if (category && category !== 'All') {
      conditions.push('q.category = ?');
      params.push(category);
    }

    if (difficulty && difficulty !== 'All') {
      conditions.push('q.difficulty = ?');
      params.push(difficulty);
    }

    if (company && company !== 'All') {
      conditions.push('q.company_tags LIKE ?');
      params.push(`%${company}%`);
    }

    if (search && search.trim()) {
      conditions.push('(q.title LIKE ? OR q.description LIKE ?)');
      params.push(`%${search.trim()}%`, `%${search.trim()}%`);
    }

    if (conditions.length > 0) {
      sql += ' WHERE ' + conditions.join(' AND ');
    }

    sql += ' ORDER BY q.id ASC';

    const questions = await query(sql, params);

    res.json({
      success: true,
      count: questions.length,
      questions
    });
  } catch (error) {
    next(error);
  }
}

// Get single question details by slug or id
async function getQuestionDetails(req, res, next) {
  try {
    const { idOrSlug } = req.params;
    const userId = req.user ? req.user.id : null;

    let sql = `
      SELECT q.*,
             ${userId ? 'CASE WHEN s.id IS NOT NULL THEN 1 ELSE 0 END AS is_solved,' : '0 AS is_solved,'}
             ${userId ? 's.language AS user_language, s.code AS user_code, s.notes AS user_notes,' : 'NULL AS user_language, NULL AS user_code, NULL AS user_notes,'}
             ${userId ? 'CASE WHEN b.id IS NOT NULL THEN 1 ELSE 0 END AS is_bookmarked' : '0 AS is_bookmarked'}
      FROM dsa_questions q
    `;

    if (userId) {
      sql += `
        LEFT JOIN dsa_submissions s ON q.id = s.question_id AND s.user_id = ${parseInt(userId, 10)}
        LEFT JOIN bookmarks b ON q.id = b.item_id AND b.item_type = 'dsa' AND b.user_id = ${parseInt(userId, 10)}
      `;
    }

    const isNumeric = /^\d+$/.test(idOrSlug);
    sql += isNumeric ? ' WHERE q.id = ?' : ' WHERE q.slug = ?';

    const rows = await query(sql, [isNumeric ? parseInt(idOrSlug, 10) : idOrSlug]);

    if (!rows || rows.length === 0) {
      return res.status(404).json({ success: false, message: 'DSA question not found.' });
    }

    const q = rows[0];

    // Parse JSON fields safely
    try {
      q.examples = JSON.parse(q.examples || '[]');
    } catch (e) {
      q.examples = [];
    }

    try {
      q.hints = JSON.parse(q.hints || '[]');
    } catch (e) {
      q.hints = [];
    }

    try {
      q.code_templates = JSON.parse(q.code_templates || '{}');
    } catch (e) {
      q.code_templates = {};
    }

    res.json({
      success: true,
      question: q
    });
  } catch (error) {
    next(error);
  }
}

// Mark problem as solved / submit solution notes
async function markSolved(req, res, next) {
  try {
    const userId = req.user.id;
    const { questionId, language = 'cpp', code = '', notes = '', status = 'solved' } = req.body;

    if (!questionId) {
      return res.status(400).json({ success: false, message: 'Question ID is required.' });
    }

    // Verify question exists
    const qRows = await query('SELECT id, title FROM dsa_questions WHERE id = ?', [questionId]);
    if (!qRows || qRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Question not found.' });
    }

    // Upsert into dsa_submissions
    await query(
      `INSERT INTO dsa_submissions (user_id, question_id, language, code, status, notes)
       VALUES (?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         language = VALUES(language),
         code = VALUES(code),
         status = VALUES(status),
         notes = VALUES(notes),
         updated_at = CURRENT_TIMESTAMP`,
      [userId, questionId, language, code, status, notes]
    );

    // Update streak points
    await query(
      'UPDATE user_streaks SET points = points + 20 WHERE user_id = ?',
      [userId]
    );

    // Log user activity
    await query(
      `INSERT INTO user_activities (user_id, activity_type, description, metadata)
       VALUES (?, 'dsa_solved', ?, ?)`,
      [userId, `Solved problem: ${qRows[0].title}`, JSON.stringify({ questionId, language })]
    );

    // Check achievement unlock: FIRST_CODE (id 1)
    try {
      await query(
        'INSERT IGNORE INTO user_achievements (user_id, achievement_id) VALUES (?, 1)',
        [userId]
      );
      
      const totalSolved = await query('SELECT COUNT(*) as count FROM dsa_submissions WHERE user_id = ? AND status = "solved"', [userId]);
      if (totalSolved[0]?.count >= 10) {
        await query('INSERT IGNORE INTO user_achievements (user_id, achievement_id) VALUES (?, 2)', [userId]);
      }
    } catch (achErr) {}

    res.json({
      success: true,
      message: `Problem marked as ${status}! +20 points awarded.`
    });
  } catch (error) {
    next(error);
  }
}

// Toggle Bookmark
async function toggleBookmark(req, res, next) {
  try {
    const userId = req.user.id;
    const { questionId } = req.body;

    if (!questionId) {
      return res.status(400).json({ success: false, message: 'Question ID required.' });
    }

    const existing = await query(
      'SELECT id FROM bookmarks WHERE user_id = ? AND item_type = "dsa" AND item_id = ?',
      [userId, questionId]
    );

    let bookmarked = false;
    if (existing && existing.length > 0) {
      await query('DELETE FROM bookmarks WHERE id = ?', [existing[0].id]);
      bookmarked = false;
    } else {
      await query(
        'INSERT INTO bookmarks (user_id, item_type, item_id) VALUES (?, "dsa", ?)',
        [userId, questionId]
      );
      bookmarked = true;
    }

    res.json({
      success: true,
      bookmarked,
      message: bookmarked ? 'Question saved to bookmarks.' : 'Question removed from bookmarks.'
    });
  } catch (error) {
    next(error);
  }
}

// Get user DSA progress stats
async function getProgress(req, res, next) {
  try {
    const userId = req.user ? req.user.id : null;

    const totalQuestions = await query('SELECT COUNT(*) as total FROM dsa_questions');
    const totalCount = totalQuestions[0]?.total || 0;

    let solvedCount = 0;
    let easySolved = 0, mediumSolved = 0, hardSolved = 0;

    if (userId) {
      const solvedRows = await query(`
        SELECT q.difficulty, COUNT(*) as count
        FROM dsa_submissions s
        JOIN dsa_questions q ON s.question_id = q.id
        WHERE s.user_id = ? AND s.status = 'solved'
        GROUP BY q.difficulty
      `, [userId]);

      solvedRows.forEach(r => {
        solvedCount += r.count;
        if (r.difficulty === 'Easy') easySolved = r.count;
        if (r.difficulty === 'Medium') mediumSolved = r.count;
        if (r.difficulty === 'Hard') hardSolved = r.count;
      });
    }

    // Category-wise totals
    const categoryStats = await query(`
      SELECT category, COUNT(*) as total
      FROM dsa_questions
      GROUP BY category
    `);

    res.json({
      success: true,
      totalCount,
      solvedCount,
      percentage: totalCount > 0 ? Math.round((solvedCount / totalCount) * 100) : 0,
      breakdown: {
        easy: easySolved,
        medium: mediumSolved,
        hard: hardSolved
      },
      categoryStats
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getQuestions,
  getQuestionDetails,
  markSolved,
  toggleBookmark,
  getProgress
};
