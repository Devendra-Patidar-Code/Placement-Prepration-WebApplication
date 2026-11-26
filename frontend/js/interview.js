/**
 * MediCaps HireReady - AI Mock Interview JavaScript
 */

let currentSession = null;
let currentQuestion = null;
let isAnswerSubmitting = false;

document.addEventListener('DOMContentLoaded', async () => {
  if (!window.location.pathname.endsWith('mock-interview.html')) return;

  setupInterviewEvents();
  await loadInterviewTopics();
  await loadInterviewHistory();
});

function setupInterviewEvents() {
  // Start Interview Form Submission
  const form = document.getElementById('startInterviewForm');
  if (form) {
    form.addEventListener('submit', handleStartInterview);
  }

  // Submit Answer Button
  const submitAnswerBtn = document.getElementById('submitAnswerBtn');
  if (submitAnswerBtn) {
    submitAnswerBtn.addEventListener('click', handleSubmitAnswer);
  }

  // Next Question Button (after evaluation)
  const nextQBtn = document.getElementById('evalNextQuestionBtn');
  if (nextQBtn) {
    nextQBtn.addEventListener('click', handleNextQuestionOrFinish);
  }

  // Finish / Return to Hub
  const finishBtn = document.getElementById('finishInterviewBtn');
  if (finishBtn) {
    finishBtn.addEventListener('click', returnToTopicHub);
  }
}

async function loadInterviewTopics() {
  const grid = document.getElementById('interviewTopicsGrid');
  if (!grid) return;

  try {
    const data = await apiRequest('/interview/topics');
    if (data && data.success && data.topics) {
      grid.innerHTML = data.topics.map(t => `
        <div class="topic-card">
          <div>
            <div class="topic-header">
              <div class="topic-icon"><i class="${t.icon}"></i></div>
              <div>
                <div class="topic-title">${t.name}</div>
                <div style="font-size:0.75rem; color:var(--primary); font-weight:600;">5 Questions Assessment</div>
              </div>
            </div>
            <p class="topic-desc" style="margin-top:0.75rem;">${t.description}</p>
          </div>
          <button class="btn btn-primary" onclick="launchInterviewTopic('${t.id}')">
            Start Mock Interview <i class="fa-solid fa-arrow-right"></i>
          </button>
        </div>
      `).join('');
    }
  } catch (err) {
    grid.innerHTML = '<p style="color:var(--error);">Failed to load interview topics.</p>';
  }
}

function launchInterviewTopic(topicId) {
  const modal = document.getElementById('interviewSetupModal');
  const select = document.getElementById('interviewTopicSelect');
  if (select) select.value = topicId;
  if (modal) modal.classList.add('active');
}

async function handleStartInterview(e) {
  e.preventDefault();
  const form = e.target;
  const topic = form.topic.value;
  const difficulty = form.difficulty.value;
  const totalQuestions = parseInt(form.totalQuestions.value, 10);
  const submitBtn = form.querySelector('button[type="submit"]');

  try {
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="spinner" style="width:16px;height:16px;"></span> Initializing Interview Room...';

    const data = await apiRequest('/interview/start', {
      method: 'POST',
      body: JSON.stringify({ topic, difficulty, totalQuestions })
    });

    if (data && data.success && data.session && data.currentQuestion) {
      currentSession = data.session;
      currentQuestion = data.currentQuestion;

      // Close modal
      const modal = document.getElementById('interviewSetupModal');
      if (modal) modal.classList.remove('active');

      // Hide Hub, Show Interview Simulation Room
      document.getElementById('interviewHub').style.display = 'none';
      document.getElementById('interviewRoom').style.display = 'block';

      // Setup Session Header
      document.getElementById('sessionTopicTitle').textContent = `${currentSession.topic} Mock Interview`;
      document.getElementById('sessionDiffBadge').textContent = currentSession.difficulty;

      // Render Question 1
      renderInterviewQuestion();
    }
  } catch (err) {
    showToast(err.message, 'error');
  } finally {
    submitBtn.disabled = false;
    submitBtn.innerHTML = 'Begin Simulation <i class="fa-solid fa-microphone"></i>';
  }
}

function renderInterviewQuestion() {
  if (!currentQuestion) return;

  // Question Counter
  document.getElementById('questionCounterLabel').textContent = `Question ${currentQuestion.questionNumber} of ${currentSession.totalQuestions}`;

  // Difficulty badge
  const diffBadge = document.getElementById('questionDiffBadge');
  if (diffBadge) {
    diffBadge.className = `badge ${currentQuestion.difficulty === 'Easy' ? 'badge-easy' : currentQuestion.difficulty === 'Medium' ? 'badge-medium' : 'badge-hard'}`;
    diffBadge.textContent = currentQuestion.difficulty;
  }

  // Engine source badge (Gemini 1.5 vs Local Bank)
  const engineBadge = document.getElementById('aiSourceTag');
  if (engineBadge) {
    if (currentQuestion.isAiGenerated) {
      engineBadge.className = 'ai-engine-tag gemini';
      engineBadge.innerHTML = '<i class="fa-solid fa-sparkles"></i> Gemini AI Verified Question';
    } else {
      engineBadge.className = 'ai-engine-tag fallback';
      engineBadge.innerHTML = '<i class="fa-solid fa-shield"></i> Medi-Caps Question Bank (Offline Fallback)';
    }
  }

  // Question Text
  document.getElementById('interviewQuestionText').textContent = currentQuestion.questionText;

  // Reset answer textarea & evaluation card
  const answerInput = document.getElementById('candidateAnswerInput');
  if (answerInput) {
    answerInput.value = '';
    answerInput.disabled = false;
  }

  const submitBtn = document.getElementById('submitAnswerBtn');
  if (submitBtn) {
    submitBtn.disabled = false;
    submitBtn.style.display = 'inline-flex';
  }

  document.getElementById('aiEvaluationCard').style.display = 'none';
}

async function handleSubmitAnswer() {
  if (isAnswerSubmitting) return;

  const answerInput = document.getElementById('candidateAnswerInput');
  const answer = answerInput ? answerInput.value.trim() : '';

  if (!answer || answer.length < 10) {
    showToast('Please write a substantive answer (at least 10 characters) before submitting.', 'warning');
    return;
  }

  const submitBtn = document.getElementById('submitAnswerBtn');

  try {
    isAnswerSubmitting = true;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="spinner" style="width:16px;height:16px;"></span> Evaluating Answer with AI...';

    const res = await apiRequest('/interview/submit-answer', {
      method: 'POST',
      body: JSON.stringify({
        sessionId: currentSession.id,
        questionId: currentQuestion.id,
        studentAnswer: answer
      })
    });

    if (res && res.success && res.evaluation) {
      renderEvaluationResult(res.evaluation, res.isSessionCompleted, res.nextQuestion);
    }
  } catch (err) {
    showToast(err.message || 'Evaluation error. Please try again.', 'error');
    submitBtn.disabled = false;
    submitBtn.innerHTML = 'Submit Answer & Evaluate <i class="fa-solid fa-check"></i>';
  } finally {
    isAnswerSubmitting = false;
  }
}

function renderEvaluationResult(evalData, isSessionCompleted, nextQ) {
  const evalCard = document.getElementById('aiEvaluationCard');
  evalCard.style.display = 'block';

  // Hide submit button, disable input
  document.getElementById('submitAnswerBtn').style.display = 'none';
  document.getElementById('candidateAnswerInput').disabled = true;

  // Score
  document.getElementById('evalScoreValue').textContent = `${evalData.score} / 10`;

  // Evaluation engine indicator
  const evalSourceEl = document.getElementById('evalSourceIndicator');
  if (evalSourceEl) {
    if (evalData.isAiGenerated) {
      evalSourceEl.className = 'ai-engine-tag gemini';
      evalSourceEl.innerHTML = '<i class="fa-solid fa-sparkles"></i> Gemini AI 1.5 Evaluation';
    } else {
      evalSourceEl.className = 'ai-engine-tag fallback';
      evalSourceEl.innerHTML = '<i class="fa-solid fa-shield"></i> Placement Heuristic Evaluation (Fallback)';
    }
  }

  // Strengths
  document.getElementById('evalStrengthsText').textContent = evalData.strengths || 'Clear effort to address the topic.';

  // Weaknesses
  document.getElementById('evalWeaknessesText').textContent = evalData.weaknesses || 'Could expand further on implementation specifics.';

  // Suggestions
  document.getElementById('evalSuggestionsText').textContent = evalData.improvementSuggestions || 'Review foundational definitions and state time/space complexity.';

  // Sample Answer
  document.getElementById('evalSampleAnswerText').textContent = evalData.sampleAnswer || 'Refer to standard language reference documentation.';

  // Action Button (Next Question vs Finish)
  const nextBtn = document.getElementById('evalNextQuestionBtn');
  const finishBtn = document.getElementById('finishInterviewBtn');

  if (isSessionCompleted) {
    nextBtn.style.display = 'none';
    finishBtn.style.display = 'inline-flex';
    finishBtn.innerHTML = '<i class="fa-solid fa-trophy"></i> Finish Interview Session (+35 Pts)';
  } else {
    nextBtn.style.display = 'inline-flex';
    finishBtn.style.display = 'none';
    nextBtn.innerHTML = `Proceed to Question ${currentQuestion.questionNumber + 1} <i class="fa-solid fa-arrow-right"></i>`;
    // Store next question reference
    currentQuestion = nextQ;
  }

  // Scroll to evaluation card smoothly
  evalCard.scrollIntoView({ behavior: 'smooth' });
}

function handleNextQuestionOrFinish() {
  renderInterviewQuestion();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function returnToTopicHub() {
  document.getElementById('interviewRoom').style.display = 'none';
  document.getElementById('interviewHub').style.display = 'block';
  loadInterviewHistory();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function loadInterviewHistory() {
  const container = document.getElementById('interviewHistoryList');
  if (!container) return;

  try {
    const data = await apiRequest('/interview/history');
    if (data && data.success && data.sessions) {
      if (data.sessions.length === 0) {
        container.innerHTML = '<div class="empty-state" style="padding:1.5rem;"><p>No completed interviews yet. Pick a topic above to begin!</p></div>';
        return;
      }

      container.innerHTML = data.sessions.map(s => {
        const dateStr = new Date(s.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
        const score = parseFloat(s.average_score || 0);
        const scoreColor = score >= 7.5 ? 'var(--success)' : score >= 5.0 ? 'var(--primary)' : 'var(--warning)';

        return `
          <div class="history-item-card">
            <div>
              <div style="font-weight:700; font-size:0.95rem; color:var(--text-main);">${s.topic} Interview</div>
              <div style="font-size:0.78rem; color:var(--text-muted);">
                <span>${dateStr}</span> • <span>${s.difficulty} Difficulty</span> • <span>${s.total_questions} Questions</span>
              </div>
            </div>
            <div style="text-align:right;">
              <div style="font-size:1.3rem; font-weight:800; color:${scoreColor};">${score.toFixed(1)} / 10</div>
              <span class="badge ${s.status === 'completed' ? 'badge-success' : 'badge-warning'}">${s.status}</span>
            </div>
          </div>
        `;
      }).join('');
    }
  } catch (err) {
    container.innerHTML = '<p style="color:var(--text-muted); font-size:0.85rem;">History data unavailable.</p>';
  }
}
