/**
 * MediCaps HireReady - Company Preparation Controller
 */

const { query } = require('../config/db');

// Get all companies with search & bookmark flags
async function getCompanies(req, res, next) {
  try {
    const userId = req.user ? req.user.id : null;
    const { search, tier } = req.query;

    let sql = `
      SELECT c.id, c.name, c.slug, c.logo, c.tagline, c.tier, c.package_range, c.verified_info,
             ${userId ? 'CASE WHEN b.id IS NOT NULL THEN 1 ELSE 0 END AS is_bookmarked' : '0 AS is_bookmarked'}
      FROM companies c
    `;

    if (userId) {
      sql += ` LEFT JOIN bookmarks b ON c.id = b.item_id AND b.item_type = 'company' AND b.user_id = ${parseInt(userId, 10)}`;
    }

    const conditions = [];
    const params = [];

    if (search && search.trim()) {
      conditions.push('(c.name LIKE ? OR c.overview LIKE ?)');
      params.push(`%${search.trim()}%`, `%${search.trim()}%`);
    }

    if (tier && tier !== 'All') {
      conditions.push('c.tier LIKE ?');
      params.push(`%${tier}%`);
    }

    if (conditions.length > 0) {
      sql += ' WHERE ' + conditions.join(' AND ');
    }

    sql += ' ORDER BY c.id ASC';

    const companies = await query(sql, params);

    res.json({
      success: true,
      count: companies.length,
      companies
    });
  } catch (error) {
    next(error);
  }
}

// Get detailed company dossier with questions
async function getCompanyDetails(req, res, next) {
  try {
    const { idOrSlug } = req.params;
    const userId = req.user ? req.user.id : null;

    let sql = `
      SELECT c.*,
             ${userId ? 'CASE WHEN b.id IS NOT NULL THEN 1 ELSE 0 END AS is_bookmarked' : '0 AS is_bookmarked'}
      FROM companies c
    `;

    if (userId) {
      sql += ` LEFT JOIN bookmarks b ON c.id = b.item_id AND b.item_type = 'company' AND b.user_id = ${parseInt(userId, 10)}`;
    }

    const isNumeric = /^\d+$/.test(idOrSlug);
    sql += isNumeric ? ' WHERE c.id = ?' : ' WHERE c.slug = ?';

    const rows = await query(sql, [isNumeric ? parseInt(idOrSlug, 10) : idOrSlug]);

    if (!rows || rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Company not found.' });
    }

    const company = rows[0];

    // Safely parse selection process rounds
    try {
      company.selection_process = JSON.parse(company.selection_process || '[]');
    } catch (e) {
      company.selection_process = [];
    }

    // Fetch company specific questions grouped by type
    const questions = await query(
      'SELECT id, type, question_text, difficulty, answer_or_approach, frequency FROM company_questions WHERE company_id = ? ORDER BY type, id ASC',
      [company.id]
    );

    const questionsGrouped = {
      coding: questions.filter(q => q.type === 'coding'),
      technical: questions.filter(q => q.type === 'technical'),
      hr: questions.filter(q => q.type === 'hr'),
      aptitude: questions.filter(q => q.type === 'aptitude')
    };

    res.json({
      success: true,
      company,
      questions: questionsGrouped,
      totalQuestions: questions.length
    });
  } catch (error) {
    next(error);
  }
}

// Toggle company bookmark
async function toggleBookmark(req, res, next) {
  try {
    const userId = req.user.id;
    const { companyId } = req.body;

    if (!companyId) {
      return res.status(400).json({ success: false, message: 'Company ID is required.' });
    }

    const existing = await query(
      'SELECT id FROM bookmarks WHERE user_id = ? AND item_type = "company" AND item_id = ?',
      [userId, companyId]
    );

    let bookmarked = false;
    if (existing && existing.length > 0) {
      await query('DELETE FROM bookmarks WHERE id = ?', [existing[0].id]);
      bookmarked = false;
    } else {
      await query(
        'INSERT INTO bookmarks (user_id, item_type, item_id) VALUES (?, "company", ?)',
        [userId, companyId]
      );
      bookmarked = true;
    }

    res.json({
      success: true,
      bookmarked,
      message: bookmarked ? 'Company added to your target list.' : 'Company removed from target list.'
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getCompanies,
  getCompanyDetails,
  toggleBookmark
};
