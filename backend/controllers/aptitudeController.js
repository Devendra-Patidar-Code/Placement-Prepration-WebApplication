/**
 * MediCaps HireReady - Aptitude Preparation Module Controller
 */

const { query } = require('../config/db');

// Get categories & statistics
async function getCategories(req, res, next) {
  try {
    const stats = await query(`
      SELECT category, COUNT(*) as total_questions,
             SUM(CASE WHEN difficulty = 'Easy' THEN 1 ELSE 0 END) as easy_count,
             SUM(CASE WHEN difficulty = 'Medium' THEN 1 ELSE 0 END) as medium_count,
             SUM(CASE WHEN difficulty = 'Hard' THEN 1 ELSE 0 END) as hard_count
      FROM aptitude_questions
      GROUP BY category
    `);

    res.json({
      success: true,
      categories: stats
    });
  } catch (error) {
    next(error);
  }
}

// Generate a randomized test
async function generateTest(req, res, next) {
  try {
    const { category, difficulty = 'Mixed', questionCount = 10, durationMinutes = 15 } = req.body;
    const limit = Math.min(Math.max(parseInt(questionCount, 10) || 10, 5), 25);

    let sql = 'SELECT id, category, subtopic, difficulty, question_text, option_a, option_b, option_c, option_d FROM aptitude_questions';
    const conditions = [];
    const params = [];

    if (category && category !== 'All' && category !== 'Mixed') {
      conditions.push('category = ?');
      params.push(category);
    }

    if (difficulty && difficulty !== 'All' && difficulty !== 'Mixed') {
      conditions.push('difficulty = ?');
      params.push(difficulty);
    }

    if (conditions.length > 0) {
      sql += ' WHERE ' + conditions.join(' AND ');
    }

    // MySQL RANDOM()
    sql += ' ORDER BY RAND() LIMIT ?';
    params.push(limit);

    const questions = await query(sql, params);

    if (!questions || questions.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No questions found matching your selected criteria. Try adjusting category or difficulty.'
      });
    }

    res.json({
      success: true,
      testConfig: {
        category: category || 'Mixed Practice',
        difficulty: difficulty || 'Mixed',
        totalQuestions: questions.length,
        durationMinutes: parseInt(durationMinutes, 10) || 15
      },
      questions: questions.map((q, idx) => ({
        index: idx + 1,
        id: q.id,
        category: q.category,
        subtopic: q.subtopic,
        difficulty: q.difficulty,
        question_text: q.question_text,
        options: {
          A: q.option_a,
          B: q.option_b,
          C: q.option_c,
          D: q.option_d
        }
      }))
    });
  } catch (error) {
    next(error);
  }
}

// Submit test, calculate score and return comprehensive review
async function submitTest(req, res, next) {
  try {
    const userId = req.user ? req.user.id : null;
    const { category, difficulty = 'Mixed', timeTakenSeconds = 0, answers = [] } = req.body;

    if (!Array.isArray(answers) || answers.length === 0) {
      return res.status(400).json({ success: false, message: 'Invalid test submission payload.' });
    }

    const questionIds = answers.map(a => a.questionId);
    const questionsFromDb = await query(
      `SELECT id, category, subtopic, difficulty, question_text, option_a, option_b, option_c, option_d, correct_option, explanation
       FROM aptitude_questions
       WHERE id IN (?)`,
      [questionIds]
    );

    const dbMap = {};
    questionsFromDb.forEach(q => {
      dbMap[q.id] = q;
    });

    let correctCount = 0;
    let incorrectCount = 0;
    let unansweredCount = 0;

    const detailedReview = answers.map((ans, idx) => {
      const q = dbMap[ans.questionId];
      if (!q) return null;

      const userChoice = ans.selectedOption ? ans.selectedOption.toUpperCase() : null;
      const isCorrect = userChoice && userChoice === q.correct_option;

      if (!userChoice) {
        unansweredCount++;
      } else if (isCorrect) {
        correctCount++;
      } else {
        incorrectCount++;
      }

      return {
        questionNumber: idx + 1,
        questionId: q.id,
        category: q.category,
        subtopic: q.subtopic,
        difficulty: q.difficulty,
        questionText: q.question_text,
        options: {
          A: q.option_a,
          B: q.option_b,
          C: q.option_c,
          D: q.option_d
        },
        selectedOption: userChoice,
        correctOption: q.correct_option,
        isCorrect: !!isCorrect,
        explanation: q.explanation
      };
    }).filter(Boolean);

    const totalQuestions = detailedReview.length;
    const scorePercentage = totalQuestions > 0 ? parseFloat(((correctCount / totalQuestions) * 100).toFixed(2)) : 0;

    let attemptId = null;

    if (userId) {
      // Save attempt to database
      const attemptResult = await query(
        `INSERT INTO aptitude_attempts (user_id, category, difficulty, total_questions, correct_answers, incorrect_answers, unanswered, score_percentage, time_taken_seconds)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [userId, category || 'Mixed Practice', difficulty, totalQuestions, correctCount, incorrectCount, unansweredCount, scorePercentage, timeTakenSeconds]
      );
      attemptId = attemptResult.insertId;

      // Save individual answers
      for (const item of detailedReview) {
        await query(
          `INSERT INTO aptitude_answers (attempt_id, question_id, selected_option, is_correct)
           VALUES (?, ?, ?, ?)`,
          [attemptId, item.questionId, item.selectedOption, item.isCorrect ? 1 : 0]
        );
      }

      // Update points
      const pointsEarned = correctCount * 5;
      await query('UPDATE user_streaks SET points = points + ? WHERE user_id = ?', [pointsEarned, userId]);

      // Log activity
      await query(
        `INSERT INTO user_activities (user_id, activity_type, description, metadata)
         VALUES (?, 'aptitude_test', ?, ?)`,
        [userId, `Completed ${category || 'Aptitude'} test with ${scorePercentage}%`, JSON.stringify({ scorePercentage, correctCount, totalQuestions })]
      );

      // Check achievement: APTITUDE_ACE (id 3) if score >= 80%
      if (scorePercentage >= 80) {
        try {
          await query('INSERT IGNORE INTO user_achievements (user_id, achievement_id) VALUES (?, 3)', [userId]);
        } catch (e) {}
      }
    }

    res.json({
      success: true,
      message: 'Test submitted and evaluated successfully!',
      attemptId,
      results: {
        category: category || 'Mixed',
        difficulty,
        totalQuestions,
        correctCount,
        incorrectCount,
        unansweredCount,
        scorePercentage,
        timeTakenSeconds
      },
      detailedReview
    });
  } catch (error) {
    next(error);
  }
}

// Get test history for current user
async function getTestHistory(req, res, next) {
  try {
    const userId = req.user.id;
    const attempts = await query(
      `SELECT id, category, difficulty, total_questions, correct_answers, incorrect_answers, unanswered, score_percentage, time_taken_seconds, created_at
       FROM aptitude_attempts
       WHERE user_id = ?
       ORDER BY created_at DESC
       LIMIT 20`,
      [userId]
    );

    res.json({
      success: true,
      attempts
    });
  } catch (error) {
    next(error);
  }
}

// Get single attempt details
async function getAttemptDetails(req, res, next) {
  try {
    const userId = req.user.id;
    const { attemptId } = req.params;

    const attempts = await query(
      'SELECT * FROM aptitude_attempts WHERE id = ? AND user_id = ?',
      [attemptId, userId]
    );

    if (!attempts || attempts.length === 0) {
      return res.status(404).json({ success: false, message: 'Test attempt not found.' });
    }

    const answers = await query(`
      SELECT a.selected_option, a.is_correct,
             q.id as question_id, q.category, q.subtopic, q.difficulty, q.question_text,
             q.option_a, q.option_b, q.option_c, q.option_d, q.correct_option, q.explanation
      FROM aptitude_answers a
      JOIN aptitude_questions q ON a.question_id = q.id
      WHERE a.attempt_id = ?
    `, [attemptId]);

    res.json({
      success: true,
      attempt: attempts[0],
      answers: answers.map(q => ({
        questionId: q.question_id,
        category: q.category,
        subtopic: q.subtopic,
        difficulty: q.difficulty,
        questionText: q.question_text,
        options: {
          A: q.option_a,
          B: q.option_b,
          C: q.option_c,
          D: q.option_d
        },
        selectedOption: q.selected_option,
        correctOption: q.correct_option,
        isCorrect: !!q.is_correct,
        explanation: q.explanation
      }))
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getCategories,
  generateTest,
  submitTest,
  getTestHistory,
  getAttemptDetails
};
