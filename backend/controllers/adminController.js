/**
 * MediCaps HireReady - Admin Panel Controller
 */

const { query } = require('../config/db');

// Platform Overview Statistics
async function getAdminStats(req, res, next) {
  try {
    const studentCount = await query('SELECT COUNT(*) as count FROM users WHERE role = "student"');
    const dsaCount = await query('SELECT COUNT(*) as count FROM dsa_questions');
    const aptCount = await query('SELECT COUNT(*) as count FROM aptitude_questions');
    const companyCount = await query('SELECT COUNT(*) as count FROM companies');
    const testCount = await query('SELECT COUNT(*) as count FROM aptitude_attempts');
    const interviewCount = await query('SELECT COUNT(*) as count FROM interview_sessions');
    const driveCount = await query('SELECT COUNT(*) as count FROM placement_drives');

    // Recent signups
    const recentSignups = await query(`
      SELECT id, name, email, enrollment_no, branch, created_at
      FROM users
      ORDER BY created_at DESC
      LIMIT 5
    `);

    res.json({
      success: true,
      stats: {
        totalStudents: studentCount[0]?.count || 0,
        totalDsaQuestions: dsaCount[0]?.count || 0,
        totalAptitudeQuestions: aptCount[0]?.count || 0,
        totalCompanies: companyCount[0]?.count || 0,
        totalAptitudeTests: testCount[0]?.count || 0,
        totalInterviewSessions: interviewCount[0]?.count || 0,
        totalPlacementDrives: driveCount[0]?.count || 0
      },
      recentSignups
    });
  } catch (error) {
    next(error);
  }
}

// Get Students List
async function getStudents(req, res, next) {
  try {
    const { search, branch } = req.query;

    let sql = `
      SELECT u.id, u.name, u.email, u.mobile, u.enrollment_no, u.branch, u.year, u.semester, u.section, u.role, u.created_at,
             COALESCE(s.points, 0) as points,
             COALESCE(s.current_streak, 0) as current_streak,
             (SELECT COUNT(*) FROM dsa_submissions sub WHERE sub.user_id = u.id AND sub.status = 'solved') as dsa_solved,
             (SELECT COUNT(*) FROM aptitude_attempts att WHERE att.user_id = u.id) as aptitude_tests
      FROM users u
      LEFT JOIN user_streaks s ON u.id = s.user_id
    `;

    const conditions = [];
    const params = [];

    if (search && search.trim()) {
      conditions.push('(u.name LIKE ? OR u.email LIKE ? OR u.enrollment_no LIKE ?)');
      params.push(`%${search.trim()}%`, `%${search.trim()}%`, `%${search.trim()}%`);
    }

    if (branch && branch !== 'All') {
      conditions.push('u.branch = ?');
      params.push(branch);
    }

    if (conditions.length > 0) {
      sql += ' WHERE ' + conditions.join(' AND ');
    }

    sql += ' ORDER BY u.created_at DESC';

    const students = await query(sql, params);

    res.json({
      success: true,
      count: students.length,
      students
    });
  } catch (error) {
    next(error);
  }
}

// Delete student account
async function deleteStudent(req, res, next) {
  try {
    const { id } = req.params;
    if (parseInt(id, 10) === req.user.id) {
      return res.status(400).json({ success: false, message: 'You cannot delete your own admin account.' });
    }

    await query('DELETE FROM users WHERE id = ?', [id]);
    res.json({ success: true, message: 'Student account deleted successfully.' });
  } catch (error) {
    next(error);
  }
}

// DSA Questions CRUD
async function createDsaQuestion(req, res, next) {
  try {
    const { title, slug, category, difficulty, company_tags, description, examples, constraints, hints, solution_approach, code_templates } = req.body;

    if (!title || !category || !difficulty || !description) {
      return res.status(400).json({ success: false, message: 'Title, category, difficulty, and description are required.' });
    }

    const finalSlug = slug || title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

    const result = await query(
      `INSERT INTO dsa_questions (title, slug, category, difficulty, company_tags, description, examples, constraints, hints, solution_approach, code_templates)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        title,
        finalSlug,
        category,
        difficulty,
        company_tags || '',
        description,
        typeof examples === 'string' ? examples : JSON.stringify(examples || []),
        constraints || '',
        typeof hints === 'string' ? hints : JSON.stringify(hints || []),
        solution_approach || '',
        typeof code_templates === 'string' ? code_templates : JSON.stringify(code_templates || {})
      ]
    );

    res.status(201).json({ success: true, message: 'DSA question created successfully.', id: result.insertId });
  } catch (error) {
    next(error);
  }
}

async function updateDsaQuestion(req, res, next) {
  try {
    const { id } = req.params;
    const { title, category, difficulty, company_tags, description, examples, constraints, hints, solution_approach } = req.body;

    await query(
      `UPDATE dsa_questions
       SET title = ?, category = ?, difficulty = ?, company_tags = ?, description = ?,
           examples = ?, constraints = ?, hints = ?, solution_approach = ?
       WHERE id = ?`,
      [
        title, category, difficulty, company_tags, description,
        typeof examples === 'string' ? examples : JSON.stringify(examples || []),
        constraints,
        typeof hints === 'string' ? hints : JSON.stringify(hints || []),
        solution_approach,
        id
      ]
    );

    res.json({ success: true, message: 'DSA question updated successfully.' });
  } catch (error) {
    next(error);
  }
}

async function deleteDsaQuestion(req, res, next) {
  try {
    const { id } = req.params;
    await query('DELETE FROM dsa_questions WHERE id = ?', [id]);
    res.json({ success: true, message: 'DSA question deleted successfully.' });
  } catch (error) {
    next(error);
  }
}

// Aptitude Questions CRUD
async function createAptitudeQuestion(req, res, next) {
  try {
    const { category, subtopic, difficulty, question_text, option_a, option_b, option_c, option_d, correct_option, explanation } = req.body;

    if (!category || !question_text || !option_a || !option_b || !correct_option) {
      return res.status(400).json({ success: false, message: 'Missing required question fields.' });
    }

    const result = await query(
      `INSERT INTO aptitude_questions (category, subtopic, difficulty, question_text, option_a, option_b, option_c, option_d, correct_option, explanation)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [category, subtopic || 'General', difficulty || 'Medium', question_text, option_a, option_b, option_c || '', option_d || '', correct_option.toUpperCase(), explanation || '']
    );

    res.status(201).json({ success: true, message: 'Aptitude question created successfully.', id: result.insertId });
  } catch (error) {
    next(error);
  }
}

async function deleteAptitudeQuestion(req, res, next) {
  try {
    const { id } = req.params;
    await query('DELETE FROM aptitude_questions WHERE id = ?', [id]);
    res.json({ success: true, message: 'Aptitude question deleted successfully.' });
  } catch (error) {
    next(error);
  }
}

// Companies CRUD
async function createCompany(req, res, next) {
  try {
    const { name, tier, package_range, overview, eligibility_criteria, selection_process, aptitude_syllabus, technical_focus, interview_tips } = req.body;

    if (!name || !overview || !eligibility_criteria) {
      return res.status(400).json({ success: false, message: 'Company name, overview, and eligibility are required.' });
    }

    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

    const result = await query(
      `INSERT INTO companies (name, slug, tier, package_range, overview, eligibility_criteria, selection_process, aptitude_syllabus, technical_focus, interview_tips)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        name,
        slug,
        tier || 'Tier 1',
        package_range || '4.0 - 8.0 LPA',
        overview,
        eligibility_criteria,
        typeof selection_process === 'string' ? selection_process : JSON.stringify(selection_process || []),
        aptitude_syllabus || '',
        technical_focus || '',
        interview_tips || ''
      ]
    );

    res.status(201).json({ success: true, message: 'Company created successfully.', id: result.insertId });
  } catch (error) {
    next(error);
  }
}

async function deleteCompany(req, res, next) {
  try {
    const { id } = req.params;
    await query('DELETE FROM companies WHERE id = ?', [id]);
    res.json({ success: true, message: 'Company deleted successfully.' });
  } catch (error) {
    next(error);
  }
}

// Placement Drives CRUD
async function createDrive(req, res, next) {
  try {
    const { company_name, role_title, package_ctc, drive_date, registration_deadline, eligibility, venue_or_link } = req.body;

    if (!company_name || !role_title || !drive_date) {
      return res.status(400).json({ success: false, message: 'Company, role, and drive date are required.' });
    }

    const result = await query(
      `INSERT INTO placement_drives (company_name, role_title, package_ctc, drive_date, registration_deadline, eligibility, venue_or_link)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [company_name, role_title, package_ctc || 'As per norms', drive_date, registration_deadline || drive_date, eligibility || 'All eligible students', venue_or_link || 'Placement Cell']
    );

    res.status(201).json({ success: true, message: 'Placement drive scheduled.', id: result.insertId });
  } catch (error) {
    next(error);
  }
}

async function deleteDrive(req, res, next) {
  try {
    const { id } = req.params;
    await query('DELETE FROM placement_drives WHERE id = ?', [id]);
    res.json({ success: true, message: 'Placement drive deleted.' });
  } catch (error) {
    next(error);
  }
}

// Activity Logs
async function getActivityLogs(req, res, next) {
  try {
    const logs = await query(`
      SELECT a.id, a.activity_type, a.description, a.created_at, u.name as user_name, u.email as user_email, u.enrollment_no
      FROM user_activities a
      JOIN users u ON a.user_id = u.id
      ORDER BY a.created_at DESC
      LIMIT 25
    `);

    res.json({ success: true, logs });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getAdminStats,
  getStudents,
  deleteStudent,
  createDsaQuestion,
  updateDsaQuestion,
  deleteDsaQuestion,
  createAptitudeQuestion,
  deleteAptitudeQuestion,
  createCompany,
  deleteCompany,
  createDrive,
  deleteDrive,
  getActivityLogs
};
