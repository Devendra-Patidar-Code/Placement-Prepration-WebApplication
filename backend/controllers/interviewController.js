/**
 * MediCaps HireReady - AI Mock Interview Controller
 */

const { query } = require('../config/db');
const { generateQuestion, evaluateAnswer } = require('../services/geminiService');

const INTERVIEW_TOPICS = [
  { id: 'Java', name: 'Java Technical Interview', icon: 'fa-brands fa-java', description: 'Core Java, Collections, Multithreading, JVM & Memory Management' },
  { id: 'C++', name: 'C++ Systems Interview', icon: 'fa-solid fa-code', description: 'Pointers, RAII, STL, OOP, Memory Leaks, Move Semantics' },
  { id: 'Python', name: 'Python Developer Interview', icon: 'fa-brands fa-python', description: 'Pythonic idioms, GIL, Generators, Decorators, AsyncIO' },
  { id: 'DSA', name: 'Data Structures & Algorithms', icon: 'fa-solid fa-diagram-project', description: 'Arrays, Trees, Graphs, Dynamic Programming, Greedy, Complexity Analysis' },
  { id: 'DBMS', name: 'DBMS & SQL Interview', icon: 'fa-solid fa-database', description: 'ACID, Normalization, Indexing, Transactions, SQL Queries' },
  { id: 'Operating System', name: 'Operating Systems', icon: 'fa-solid fa-microchip', description: 'Processes, Threads, Deadlocks, Virtual Memory, Scheduling' },
  { id: 'Computer Networks', name: 'Computer Networks', icon: 'fa-solid fa-network-wired', description: 'OSI/TCP-IP, DNS, HTTP/HTTPS, Routing, Sockets, Congestion Control' },
  { id: 'OOP', name: 'Object Oriented Programming', icon: 'fa-solid fa-cubes', description: 'Pillars of OOP, SOLID Principles, Design Patterns, Composition vs Inheritance' },
  { id: 'HR', name: 'HR & Behavioral Interview', icon: 'fa-solid fa-user-tie', description: 'STAR Method, Conflict Resolution, Strengths/Weaknesses, Medi-Caps Placement Fit' },
  { id: 'Mixed technical interview', name: 'Mixed Technical Interview', icon: 'fa-solid fa-laptop-code', description: 'Full-stack fundamentals, System Design, REST APIs, CS Fundamentals' }
];

// Get topics
async function getTopics(req, res, next) {
  try {
    res.json({
      success: true,
      topics: INTERVIEW_TOPICS
    });
  } catch (error) {
    next(error);
  }
}

// Start a new interview session and fetch Question 1
async function startSession(req, res, next) {
  try {
    const userId = req.user.id;
    const { topic = 'Mixed technical interview', difficulty = 'Medium', totalQuestions = 5 } = req.body;

    const count = Math.min(Math.max(parseInt(totalQuestions, 10) || 5, 3), 10);

    // Create session in DB
    const sessionResult = await query(
      `INSERT INTO interview_sessions (user_id, topic, difficulty, total_questions, status)
       VALUES (?, ?, ?, ?, 'in_progress')`,
      [userId, topic, difficulty, count]
    );

    const sessionId = sessionResult.insertId;

    // Generate Question 1 via Gemini AI / Local Fallback
    const q1Data = await generateQuestion(topic, difficulty, []);

    // Save Question 1 into interview_questions
    const qInsert = await query(
      `INSERT INTO interview_questions (session_id, question_number, question_text, difficulty, is_ai_generated)
       VALUES (?, 1, ?, ?, ?)`,
      [sessionId, q1Data.question, q1Data.difficulty, q1Data.is_ai_generated ? 1 : 0]
    );

    res.status(201).json({
      success: true,
      sessionId,
      session: {
        id: sessionId,
        topic,
        difficulty,
        totalQuestions: count,
        currentQuestionNumber: 1
      },
      currentQuestion: {
        id: qInsert.insertId,
        questionNumber: 1,
        questionText: q1Data.question,
        difficulty: q1Data.difficulty,
        isAiGenerated: q1Data.is_ai_generated
      }
    });
  } catch (error) {
    next(error);
  }
}

// Submit answer for current question and evaluate
async function submitAnswer(req, res, next) {
  try {
    const userId = req.user.id;
    const { sessionId, questionId, studentAnswer } = req.body;

    if (!sessionId || !questionId) {
      return res.status(400).json({ success: false, message: 'Session ID and Question ID are required.' });
    }

    // Verify session
    const sessions = await query(
      'SELECT * FROM interview_sessions WHERE id = ? AND user_id = ?',
      [sessionId, userId]
    );
    if (!sessions || sessions.length === 0) {
      return res.status(404).json({ success: false, message: 'Interview session not found.' });
    }
    const session = sessions[0];

    // Verify question
    const questions = await query(
      'SELECT * FROM interview_questions WHERE id = ? AND session_id = ?',
      [questionId, sessionId]
    );
    if (!questions || questions.length === 0) {
      return res.status(404).json({ success: false, message: 'Question not found in this session.' });
    }
    const currentQ = questions[0];

    // Evaluate answer with Gemini / Local Evaluator
    const evaluation = await evaluateAnswer(session.topic, currentQ.question_text, studentAnswer, currentQ.difficulty);

    // Update question record
    await query(
      `UPDATE interview_questions
       SET student_answer = ?,
           score = ?,
           strengths = ?,
           weaknesses = ?,
           improvement_suggestions = ?,
           sample_answer = ?,
           is_ai_generated = ?
       WHERE id = ?`,
      [
        studentAnswer,
        evaluation.score,
        evaluation.strengths,
        evaluation.weaknesses,
        evaluation.improvement_suggestions,
        evaluation.sample_answer,
        evaluation.is_ai_generated ? 1 : 0,
        questionId
      ]
    );

    const isLastQuestion = currentQ.question_number >= session.total_questions;
    let nextQuestion = null;

    if (!isLastQuestion) {
      // Gather all previously asked questions in this session
      const prevQRows = await query('SELECT question_text FROM interview_questions WHERE session_id = ?', [sessionId]);
      const prevTexts = prevQRows.map(r => r.question_text);

      const nextQNumber = currentQ.question_number + 1;
      const nextQData = await generateQuestion(session.topic, session.difficulty, prevTexts);

      const nextInsert = await query(
        `INSERT INTO interview_questions (session_id, question_number, question_text, difficulty, is_ai_generated)
         VALUES (?, ?, ?, ?, ?)`,
        [sessionId, nextQNumber, nextQData.question, nextQData.difficulty, nextQData.is_ai_generated ? 1 : 0]
      );

      nextQuestion = {
        id: nextInsert.insertId,
        questionNumber: nextQNumber,
        questionText: nextQData.question,
        difficulty: nextQData.difficulty,
        isAiGenerated: nextQData.is_ai_generated
      };
    } else {
      // Calculate overall session average
      const avgRows = await query(
        'SELECT AVG(score) as avg_score FROM interview_questions WHERE session_id = ?',
        [sessionId]
      );
      const avgScore = parseFloat(Number(avgRows[0]?.avg_score || 0).toFixed(2));

      await query(
        'UPDATE interview_sessions SET status = "completed", average_score = ? WHERE id = ?',
        [avgScore, sessionId]
      );

      // Award points & log activity
      await query('UPDATE user_streaks SET points = points + 35 WHERE user_id = ?', [userId]);
      await query(
        `INSERT INTO user_activities (user_id, activity_type, description, metadata)
         VALUES (?, 'interview_completed', ?, ?)`,
        [userId, `Completed AI Mock Interview on ${session.topic} (Score: ${avgScore}/10)`, JSON.stringify({ sessionId, topic: session.topic, avgScore })]
      );

      // Check achievement: INTERVIEW_READY (id 4)
      try {
        await query('INSERT IGNORE INTO user_achievements (user_id, achievement_id) VALUES (?, 4)', [userId]);
      } catch (e) {}
    }

    res.json({
      success: true,
      evaluation: {
        score: evaluation.score,
        strengths: evaluation.strengths,
        weaknesses: evaluation.weaknesses,
        improvementSuggestions: evaluation.improvement_suggestions,
        sampleAnswer: evaluation.sample_answer,
        isAiGenerated: evaluation.is_ai_generated
      },
      isSessionCompleted: isLastQuestion,
      nextQuestion
    });
  } catch (error) {
    next(error);
  }
}

// Get session details and feedback
async function getSessionDetails(req, res, next) {
  try {
    const userId = req.user.id;
    const { sessionId } = req.params;

    const sessions = await query(
      'SELECT * FROM interview_sessions WHERE id = ? AND user_id = ?',
      [sessionId, userId]
    );

    if (!sessions || sessions.length === 0) {
      return res.status(404).json({ success: false, message: 'Session not found.' });
    }

    const questions = await query(
      'SELECT * FROM interview_questions WHERE session_id = ? ORDER BY question_number ASC',
      [sessionId]
    );

    res.json({
      success: true,
      session: sessions[0],
      questions
    });
  } catch (error) {
    next(error);
  }
}

// Get user past interview sessions
async function getUserSessions(req, res, next) {
  try {
    const userId = req.user.id;
    const sessions = await query(
      `SELECT s.*, COUNT(q.id) as questions_answered
       FROM interview_sessions s
       LEFT JOIN interview_questions q ON s.id = q.session_id AND q.student_answer IS NOT NULL
       WHERE s.user_id = ?
       GROUP BY s.id
       ORDER BY s.created_at DESC
       LIMIT 15`,
      [userId]
    );

    res.json({
      success: true,
      sessions
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getTopics,
  startSession,
  submitAnswer,
  getSessionDetails,
  getUserSessions
};
