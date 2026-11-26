/**
 * MediCaps HireReady - Resume Builder & ATS Review Controller
 */

const { query } = require('../config/db');
const { reviewResume } = require('../services/geminiService');

// Get current user's resume
async function getResume(req, res, next) {
  try {
    const userId = req.user.id;

    const rows = await query('SELECT * FROM resumes WHERE user_id = ?', [userId]);

    if (rows && rows.length > 0) {
      const resume = rows[0];
      try {
        resume.resume_data = JSON.parse(resume.resume_data || '{}');
      } catch (e) {
        resume.resume_data = {};
      }
      try {
        resume.feedback = JSON.parse(resume.feedback || 'null');
      } catch (e) {}

      return res.json({
        success: true,
        resume
      });
    }

    // Default template seeded with user profile
    const userRows = await query(`
      SELECT u.name, u.email, u.mobile, u.enrollment_no, u.branch, u.year,
             p.bio, p.cgpa, p.skills, p.github_url, p.linkedin_url
      FROM users u
      LEFT JOIN user_profiles p ON u.id = p.user_id
      WHERE u.id = ?
    `, [userId]);

    const user = userRows[0] || {};

    const defaultResumeData = {
      personal_info: {
        full_name: user.name || 'Medi-Caps Student',
        email: user.email || '',
        phone: user.mobile || '',
        location: 'Indore, Madhya Pradesh',
        linkedin: user.linkedin_url || 'https://linkedin.com/in/student',
        github: user.github_url || 'https://github.com/student',
        portfolio: '',
        summary: user.bio || 'Motivated engineering student at Medi-Caps University with strong fundamentals in Data Structures, Algorithms, and Modern Web Development. Eager to contribute to scalable software engineering teams.'
      },
      education: [
        {
          degree: 'Bachelor of Technology (B.Tech)',
          institution: 'Medi-Caps University, Indore',
          field_of_study: user.branch || 'Computer Science & Engineering',
          start_year: '2022',
          end_year: '2026',
          cgpa: user.cgpa ? `${user.cgpa} CGPA` : '8.5 CGPA'
        },
        {
          degree: 'Higher Secondary Certificate (Class XII)',
          institution: 'CBSE Board School',
          field_of_study: 'Science (PCM)',
          start_year: '2020',
          end_year: '2022',
          cgpa: '91.4%'
        }
      ],
      skills: user.skills ? user.skills.split(',').map(s => s.trim()) : ['C++', 'Java', 'Python', 'JavaScript', 'SQL', 'Git', 'Data Structures', 'REST APIs'],
      projects: [
        {
          title: 'MediCaps HireReady Portal',
          technologies: 'Node.js, Express, MySQL, Vanilla JS, Chart.js, Gemini AI',
          duration: 'Jan 2026 - Present',
          description: 'Architected a centralized placement preparation platform with interactive DSA tracker, CBT aptitude engine, and AI mock interview simulations.',
          link: 'https://github.com/medicaps-hireready'
        },
        {
          title: 'Campus Event Management System',
          technologies: 'JavaScript, HTML5, CSS3, RESTful APIs, MySQL',
          duration: 'Aug 2025 - Nov 2025',
          description: 'Developed an online registration and ticketing portal for college technical symposiums handling 1,500+ participants.',
          link: ''
        }
      ],
      experience: [
        {
          role: 'Full Stack Development Intern',
          company: 'TechSolutions Innovation Lab',
          duration: 'Jun 2025 - Aug 2025',
          location: 'Indore, MP (Remote)',
          description: 'Collaborated with senior engineers to implement user authentication, optimized relational database schemas, and improved API response latency by 25%.'
        }
      ],
      certifications: [
        {
          name: 'Data Structures and Algorithms Specialization',
          issuer: 'Coursera / DeepLearning.AI',
          issue_date: '2025',
          credential_url: ''
        }
      ],
      achievements: [
        'Dean\'s Honor List for Academic Excellence at Medi-Caps University',
        'Secured Top 5% rank in Inter-College Coding Hackathon 2025'
      ]
    };

    res.json({
      success: true,
      resume: {
        user_id: userId,
        title: 'Placement Resume',
        resume_data: defaultResumeData,
        ats_score: 75,
        feedback: null
      }
    });
  } catch (error) {
    next(error);
  }
}

// Save or update resume
async function saveResume(req, res, next) {
  try {
    const userId = req.user.id;
    const { title = 'My Placement Resume', resumeData } = req.body;

    if (!resumeData) {
      return res.status(400).json({ success: false, message: 'Resume data is required.' });
    }

    // Run quick ATS rule check for baseline score
    const reviewResult = await reviewResume(resumeData);

    const jsonString = JSON.stringify(resumeData);
    const feedbackString = JSON.stringify(reviewResult);

    await query(
      `INSERT INTO resumes (user_id, title, resume_data, ats_score, feedback)
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         title = VALUES(title),
         resume_data = VALUES(resume_data),
         ats_score = VALUES(ats_score),
         feedback = VALUES(feedback),
         updated_at = CURRENT_TIMESTAMP`,
      [userId, title, jsonString, reviewResult.ats_score, feedbackString]
    );

    // Award streak points
    await query('UPDATE user_streaks SET points = points + 25 WHERE user_id = ?', [userId]);

    // Log activity
    await query(
      `INSERT INTO user_activities (user_id, activity_type, description, metadata)
       VALUES (?, 'resume_updated', 'Saved placement resume with ATS Score: ' || ?, ?)`,
      [userId, `${reviewResult.ats_score}%`, JSON.stringify({ atsScore: reviewResult.ats_score })]
    );

    // Unlock achievement: RESUME_BUILDER (id 5)
    try {
      await query('INSERT IGNORE INTO user_achievements (user_id, achievement_id) VALUES (?, 5)', [userId]);
    } catch (e) {}

    res.json({
      success: true,
      message: 'Resume saved successfully!',
      atsScore: reviewResult.ats_score,
      review: reviewResult
    });
  } catch (error) {
    next(error);
  }
}

// Review with Gemini AI
async function reviewResumeWithAI(req, res, next) {
  try {
    const userId = req.user.id;
    const { resumeData } = req.body;

    if (!resumeData) {
      return res.status(400).json({ success: false, message: 'Resume data required for review.' });
    }

    const review = await reviewResume(resumeData);

    // Update database record
    await query(
      `UPDATE resumes
       SET ats_score = ?,
           feedback = ?
       WHERE user_id = ?`,
      [review.ats_score, JSON.stringify(review), userId]
    );

    res.json({
      success: true,
      review
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getResume,
  saveResume,
  reviewResumeWithAI
};
