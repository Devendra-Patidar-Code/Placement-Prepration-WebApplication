/**
 * MediCaps HireReady - Gemini AI Service
 * Connects with Google Gemini API with robust offline fallback handling
 * Never crashes or leaves the user with an infinite loading screen
 */

const { getGenerativeModel, isGeminiConfigured } = require('../config/gemini');
const { getFallbackQuestion, evaluateAnswerLocally } = require('../utils/fallbackQuestions');

/**
 * Generate a single interview question for the chosen topic and difficulty
 */
async function generateQuestion(topic, difficulty = 'Medium', previousQuestions = []) {
  if (!isGeminiConfigured()) {
    const fallback = getFallbackQuestion(topic, difficulty, previousQuestions.length + 1);
    return {
      question: fallback.question,
      difficulty: fallback.difficulty,
      topic: fallback.topic,
      is_ai_generated: false
    };
  }

  try {
    const model = getGenerativeModel(process.env.GEMINI_MODEL || 'gemini-1.5-flash');
    if (!model) {
      throw new Error('Model initialization returned null');
    }

    const prompt = `You are a Senior Technical Interviewer for top campus placement drives (TCS, Infosys, Amazon, Microsoft).
Generate ONE realistic interview question for a college student.
Topic: ${topic}
Difficulty: ${difficulty}
Avoid asking any of these previously asked questions:
${previousQuestions.map((q, i) => `${i + 1}. ${q}`).join('\n') || 'None'}

Return ONLY a valid JSON object in this format (no markdown code blocks, just raw JSON):
{
  "question": "The interview question text here",
  "difficulty": "${difficulty}",
  "topic": "${topic}"
}`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    let text = response.text().trim();

    // Clean markdown code blocks if returned
    if (text.startsWith('```json')) {
      text = text.replace(/```json\n?/, '').replace(/\n?```$/, '');
    } else if (text.startsWith('```')) {
      text = text.replace(/```\n?/, '').replace(/\n?```$/, '');
    }

    const parsed = JSON.parse(text);
    return {
      question: parsed.question,
      difficulty: parsed.difficulty || difficulty,
      topic: parsed.topic || topic,
      is_ai_generated: true
    };
  } catch (error) {
    console.warn(`⚠️ [Gemini AI] Fallback triggered for question generation (${error.message}). Using local bank.`);
    const fallback = getFallbackQuestion(topic, difficulty, previousQuestions.length + 1);
    return {
      question: fallback.question,
      difficulty: fallback.difficulty,
      topic: fallback.topic,
      is_ai_generated: false,
      fallback_reason: error.message
    };
  }
}

/**
 * Evaluate student's written response using Gemini AI or Local Evaluator
 */
async function evaluateAnswer(topic, questionText, studentAnswer, difficulty = 'Medium') {
  if (!studentAnswer || studentAnswer.trim().length === 0) {
    return {
      score: 0,
      strengths: 'None',
      weaknesses: 'No answer was provided.',
      improvement_suggestions: 'Make sure to write a detailed answer addressing the core question.',
      sample_answer: 'Please provide an answer to receive targeted feedback.',
      is_ai_generated: false
    };
  }

  if (!isGeminiConfigured()) {
    return evaluateAnswerLocally(topic, questionText, studentAnswer, difficulty);
  }

  try {
    const model = getGenerativeModel(process.env.GEMINI_MODEL || 'gemini-1.5-flash');
    if (!model) {
      throw new Error('Model unavailable');
    }

    const prompt = `You are a Senior Engineering Hiring Manager evaluating a campus placement candidate.
Evaluate the candidate's answer strictly and constructively.

Topic: ${topic}
Difficulty: ${difficulty}
Question: "${questionText}"
Candidate Answer: "${studentAnswer}"

Evaluate on:
1. Technical correctness and clarity.
2. Depth of knowledge and relevant terminology.
3. Edge cases and practical understanding.

Return ONLY a valid JSON object (no markdown formatting, no code fences):
{
  "score": 8.5,
  "strengths": "Clear breakdown of ...",
  "weaknesses": "Could mention ...",
  "improvement_suggestions": "Structure the answer using ...",
  "sample_answer": "An ideal high-scoring answer would be: ..."
}
Score must be a float between 0.0 and 10.0.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    let text = response.text().trim();

    if (text.startsWith('```json')) {
      text = text.replace(/```json\n?/, '').replace(/\n?```$/, '');
    } else if (text.startsWith('```')) {
      text = text.replace(/```\n?/, '').replace(/\n?```$/, '');
    }

    const parsed = JSON.parse(text);
    return {
      score: typeof parsed.score === 'number' ? parsed.score : parseFloat(parsed.score) || 7.0,
      strengths: parsed.strengths || 'Demonstrated foundational knowledge of the subject.',
      weaknesses: parsed.weaknesses || 'Could elaborate more on architectural trade-offs.',
      improvement_suggestions: parsed.improvement_suggestions || 'Practice concise technical definitions with code examples.',
      sample_answer: parsed.sample_answer || 'Refer to standard engineering reference documentation.',
      is_ai_generated: true
    };
  } catch (error) {
    console.warn(`⚠️ [Gemini AI] Fallback triggered for evaluation (${error.message}). Using local evaluator.`);
    return evaluateAnswerLocally(topic, questionText, studentAnswer, difficulty);
  }
}

/**
 * Review Resume with AI or Rule-Based ATS Engine
 */
async function reviewResume(resumeData) {
  // Rule based baseline score calculation
  let score = 40;
  const tips = [];
  const strengths = [];

  if (resumeData.personal_info?.email && resumeData.personal_info?.phone) {
    score += 10;
    strengths.push('Complete contact information provided.');
  } else {
    tips.push('Add complete contact details (email, phone, LinkedIn/GitHub).');
  }

  if (Array.isArray(resumeData.education) && resumeData.education.length > 0) {
    score += 15;
    strengths.push('Educational history clearly documented.');
  } else {
    tips.push('Include your degree, college name, branch, and current CGPA.');
  }

  if (Array.isArray(resumeData.skills) && resumeData.skills.length >= 5) {
    score += 15;
    strengths.push('Strong diversity of technical skills listed.');
  } else {
    tips.push('List at least 5-8 relevant technical skills (languages, frameworks, databases, tools).');
  }

  if (Array.isArray(resumeData.projects) && resumeData.projects.length >= 2) {
    score += 15;
    strengths.push('Good project portfolio showing practical software application.');
  } else {
    tips.push('Add at least 2 detailed technical projects with technologies used and measurable outcomes.');
  }

  if (Array.isArray(resumeData.experience) && resumeData.experience.length > 0) {
    score += 10;
    strengths.push('Internship or practical training experience included.');
  }

  if (isGeminiConfigured()) {
    try {
      const model = getGenerativeModel(process.env.GEMINI_MODEL || 'gemini-1.5-flash');
      if (model) {
        const prompt = `You are an expert Campus Placement ATS Reviewer and Tech Recruiter.
Analyze the following student resume data:
${JSON.stringify(resumeData, null, 2)}

Provide structured feedback in raw JSON only:
{
  "ats_score": 82,
  "strengths": ["Clear technical stack", "Quantifiable project achievements"],
  "weaknesses": ["Lack of cloud deployment metrics", "Need stronger action verbs"],
  "actionable_tips": ["Use action verbs like Developed, Architected, Spearheaded", "Include GitHub live demo links"],
  "summary": "Solid student resume ready for IT services and product placement drives."
}`;
        const result = await model.generateContent(prompt);
        let text = (await result.response).text().trim();
        if (text.startsWith('```json')) text = text.replace(/```json\n?/, '').replace(/\n?```$/, '');
        else if (text.startsWith('```')) text = text.replace(/```\n?/, '').replace(/\n?```$/, '');
        const aiReview = JSON.parse(text);
        return {
          ...aiReview,
          is_ai_generated: true
        };
      }
    } catch (err) {
      console.warn('Gemini resume review fallback:', err.message);
    }
  }

  return {
    ats_score: Math.min(score, 95),
    strengths,
    weaknesses: tips.slice(0, 2),
    actionable_tips: tips,
    summary: 'Resume assessed via ATS placement heuristic rules. Align project descriptions with STAR format.',
    is_ai_generated: false
  };
}

module.exports = {
  generateQuestion,
  evaluateAnswer,
  reviewResume
};
