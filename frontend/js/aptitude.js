/**
 * MediCaps HireReady - Aptitude Test System JavaScript (CBT Engine)
 * CSP Compliant: No inline event handlers (uses addEventListener & event delegation)
 */

let activeTestQuestions = [];
let userAnswers = {}; // { questionId: selectedOption }
let markedForReview = new Set();
let currentQuestionIndex = 0;
let testTimerInterval = null;
let secondsRemaining = 0;
let totalTestSeconds = 0;
let currentTestConfig = {};
let aptitudeChart = null;

document.addEventListener('DOMContentLoaded', async () => {
  if (!window.location.pathname.endsWith('aptitude.html')) return;

  setupAptitudeEvents();
  await loadAptitudeCategories();
  await loadTestHistory();
});

function setupAptitudeEvents() {
  // Test modal trigger buttons (Category cards & main button)
  document.querySelectorAll('[data-action="open-test-modal"]').forEach(btn => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.category || 'All';
      openTestModalWithCategory(cat);
    });
  });

  // Test modal close and cancel buttons
  const modalOverlay = document.getElementById('testConfigModalOverlay');
  const closeTestModal = () => {
    if (modalOverlay) modalOverlay.classList.remove('active');
  };

  document.getElementById('closeTestModalBtn')?.addEventListener('click', closeTestModal);
  document.getElementById('cancelTestModalBtn')?.addEventListener('click', closeTestModal);

  if (modalOverlay) {
    modalOverlay.addEventListener('click', (e) => {
      if (e.target === modalOverlay) closeTestModal();
    });
  }

  // Start Test Form submission
  const startTestForm = document.getElementById('startTestForm');
  if (startTestForm) {
    startTestForm.addEventListener('submit', handleStartTest);
  }

  // Navigation Buttons in CBT
  const prevBtn = document.getElementById('cbtPrevBtn');
  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      if (currentQuestionIndex > 0) {
        currentQuestionIndex--;
        renderCurrentQuestion();
      }
    });
  }

  const nextBtn = document.getElementById('cbtNextBtn');
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      if (currentQuestionIndex < activeTestQuestions.length - 1) {
        currentQuestionIndex++;
        renderCurrentQuestion();
      }
    });
  }

  // Mark for review button
  const reviewBtn = document.getElementById('cbtMarkReviewBtn');
  if (reviewBtn) {
    reviewBtn.addEventListener('click', () => {
      const q = activeTestQuestions[currentQuestionIndex];
      if (!q) return;

      if (markedForReview.has(q.id)) {
        markedForReview.delete(q.id);
        reviewBtn.innerHTML = '<i class="fa-regular fa-bookmark"></i> Mark for Review';
      } else {
        markedForReview.add(q.id);
        reviewBtn.innerHTML = '<i class="fa-solid fa-bookmark"></i> Marked for Review';
      }
      renderPalette();
    });
  }

  // Clear response button
  const clearBtn = document.getElementById('cbtClearBtn');
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      const q = activeTestQuestions[currentQuestionIndex];
      if (!q) return;
      delete userAnswers[q.id];
      renderCurrentQuestion();
      renderPalette();
    });
  }

  // Submit Test Button
  const submitBtn = document.getElementById('cbtSubmitTestBtn');
  if (submitBtn) {
    submitBtn.addEventListener('click', () => {
      const unanswered = activeTestQuestions.length - Object.keys(userAnswers).length;
      if (confirm(`Are you sure you want to submit your test?\nUnanswered questions: ${unanswered}\nOnce submitted, answers cannot be modified.`)) {
        submitCurrentTest();
      }
    });
  }

  // Retake / Return to Hub button
  const returnHubBtn = document.getElementById('returnToHubBtn');
  if (returnHubBtn) {
    returnHubBtn.addEventListener('click', () => {
      document.getElementById('cbtContainer').style.display = 'none';
      document.getElementById('testResultsContainer').style.display = 'none';
      document.getElementById('aptitudeHub').style.display = 'block';
      loadTestHistory();
    });
  }

  // Event Delegation for Options Selection (no inline onclick)
  const optionsContainer = document.getElementById('cbtOptionsList');
  if (optionsContainer) {
    optionsContainer.addEventListener('click', (e) => {
      const item = e.target.closest('[data-action="select-option"]');
      if (item) {
        const questionId = parseInt(item.dataset.questionId, 10);
        const letter = item.dataset.option;
        if (questionId && letter) {
          selectTestOption(questionId, letter);
        }
      }
    });
  }

  // Event Delegation for Question Palette Buttons (no inline onclick)
  const paletteGrid = document.getElementById('cbtPaletteGrid');
  if (paletteGrid) {
    paletteGrid.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-action="jump-question"]');
      if (btn) {
        const idx = parseInt(btn.dataset.index, 10);
        if (!isNaN(idx)) {
          jumpToQuestion(idx);
        }
      }
    });
  }
}

async function loadAptitudeCategories() {
  try {
    const data = await apiRequest('/aptitude/categories');
    if (data && data.success && data.categories) {
      const quant = data.categories.find(c => c.category === 'Quantitative Aptitude') || { total_questions: 15, easy_count: 5, medium_count: 7, hard_count: 3 };
      const logical = data.categories.find(c => c.category === 'Logical Reasoning') || { total_questions: 12, easy_count: 4, medium_count: 6, hard_count: 2 };
      const verbal = data.categories.find(c => c.category === 'Verbal Ability') || { total_questions: 10, easy_count: 4, medium_count: 5, hard_count: 1 };

      const setStats = (prefix, obj) => {
        const el = document.getElementById(`${prefix}Count`);
        if (el) el.textContent = `${obj.total_questions || 0} Questions`;
      };

      setStats('quant', quant);
      setStats('logical', logical);
      setStats('verbal', verbal);
    }
  } catch (e) {}
}

async function handleStartTest(e) {
  e.preventDefault();
  const form = e.target;
  const category = form.category.value;
  const difficulty = form.difficulty.value;
  const questionCount = parseInt(form.questionCount.value, 10);
  const durationMinutes = parseInt(form.durationMinutes.value, 10);

  const submitBtn = form.querySelector('button[type="submit"]');

  try {
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="spinner" style="width:16px;height:16px;"></span> Generating Test Paper...';

    const data = await apiRequest('/aptitude/generate-test', {
      method: 'POST',
      body: JSON.stringify({ category, difficulty, questionCount, durationMinutes })
    });

    if (data && data.success && data.questions) {
      activeTestQuestions = data.questions;
      currentTestConfig = data.testConfig;
      userAnswers = {};
      markedForReview.clear();
      currentQuestionIndex = 0;

      // Close modal if open
      const modal = document.getElementById('testConfigModalOverlay');
      if (modal) modal.classList.remove('active');

      // Hide hub, Show CBT view
      document.getElementById('aptitudeHub').style.display = 'none';
      document.getElementById('testResultsContainer').style.display = 'none';
      document.getElementById('cbtContainer').style.display = 'block';

      // Set test header
      document.getElementById('cbtTestTitle').textContent = `${currentTestConfig.category} Mock Assessment`;
      document.getElementById('cbtTestMeta').textContent = `${currentTestConfig.totalQuestions} Questions | ${currentTestConfig.difficulty} Difficulty`;

      // Start Countdown Timer
      startCountdownTimer(currentTestConfig.durationMinutes * 60);

      // Render Question & Palette
      renderCurrentQuestion();
      renderPalette();
    }
  } catch (err) {
    showToast(err.message, 'error');
  } finally {
    submitBtn.disabled = false;
    submitBtn.innerHTML = 'Start Practice Test <i class="fa-solid fa-arrow-right"></i>';
  }
}

function startCountdownTimer(seconds) {
  if (testTimerInterval) clearInterval(testTimerInterval);

  secondsRemaining = seconds;
  totalTestSeconds = seconds;

  const timerEl = document.getElementById('cbtTimerDisplay');
  const updateDisplay = () => {
    const mins = Math.floor(secondsRemaining / 60);
    const secs = secondsRemaining % 60;
    if (timerEl) {
      timerEl.textContent = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
      if (secondsRemaining <= 120) {
        timerEl.parentElement.classList.add('warning');
      } else {
        timerEl.parentElement.classList.remove('warning');
      }
    }

    if (secondsRemaining <= 0) {
      clearInterval(testTimerInterval);
      showToast('Time expired! Automatically submitting your test...', 'warning');
      submitCurrentTest();
    }
    secondsRemaining--;
  };

  updateDisplay();
  testTimerInterval = setInterval(updateDisplay, 1000);
}

function renderCurrentQuestion() {
  const q = activeTestQuestions[currentQuestionIndex];
  if (!q) return;

  // Header badges
  document.getElementById('cbtQuestionNumberBadge').textContent = `Question ${currentQuestionIndex + 1} of ${activeTestQuestions.length}`;
  document.getElementById('cbtQuestionTopicBadge').textContent = q.subtopic || q.category;

  const diffBadge = document.getElementById('cbtQuestionDiffBadge');
  if (diffBadge) {
    diffBadge.className = `badge ${q.difficulty === 'Easy' ? 'badge-easy' : q.difficulty === 'Medium' ? 'badge-medium' : 'badge-hard'}`;
    diffBadge.textContent = q.difficulty;
  }

  // Question Text
  document.getElementById('cbtQuestionText').textContent = q.question_text;

  // Options List
  const optionsContainer = document.getElementById('cbtOptionsList');
  const selected = userAnswers[q.id];

  optionsContainer.innerHTML = ['A', 'B', 'C', 'D'].map(key => {
    const optionText = q.options[key];
    if (!optionText) return '';
    const isSelected = selected === key;
    return `
      <div class="option-item ${isSelected ? 'selected' : ''}" data-action="select-option" data-question-id="${q.id}" data-option="${key}">
        <div class="option-letter">${key}</div>
        <div class="option-label">${optionText}</div>
      </div>
    `;
  }).join('');

  // Prev / Next button states
  const prevBtn = document.getElementById('cbtPrevBtn');
  const nextBtn = document.getElementById('cbtNextBtn');
  if (prevBtn) prevBtn.disabled = currentQuestionIndex === 0;
  if (nextBtn) {
    if (currentQuestionIndex === activeTestQuestions.length - 1) {
      nextBtn.innerHTML = 'Review Summary <i class="fa-solid fa-flag-checkered"></i>';
    } else {
      nextBtn.innerHTML = 'Next Question <i class="fa-solid fa-arrow-right"></i>';
    }
  }

  // Review button state
  const reviewBtn = document.getElementById('cbtMarkReviewBtn');
  if (reviewBtn) {
    if (markedForReview.has(q.id)) {
      reviewBtn.innerHTML = '<i class="fa-solid fa-bookmark"></i> Marked for Review';
    } else {
      reviewBtn.innerHTML = '<i class="fa-regular fa-bookmark"></i> Mark for Review';
    }
  }
}

function selectTestOption(questionId, letter) {
  userAnswers[questionId] = letter;
  renderCurrentQuestion();
  renderPalette();
}

function renderPalette() {
  const paletteGrid = document.getElementById('cbtPaletteGrid');
  if (!paletteGrid) return;

  paletteGrid.innerHTML = activeTestQuestions.map((q, idx) => {
    const isCurrent = idx === currentQuestionIndex;
    const isAnswered = !!userAnswers[q.id];
    const isReview = markedForReview.has(q.id);

    let stateClass = '';
    if (isReview) stateClass = 'marked-review';
    else if (isAnswered) stateClass = 'answered';

    return `
      <button class="palette-btn ${stateClass} ${isCurrent ? 'current' : ''}"
              data-action="jump-question"
              data-index="${idx}"
              title="Question ${idx + 1}">
        ${idx + 1}
      </button>
    `;
  }).join('');
}

function jumpToQuestion(idx) {
  currentQuestionIndex = idx;
  renderCurrentQuestion();
  renderPalette();
}

async function submitCurrentTest() {
  if (testTimerInterval) clearInterval(testTimerInterval);

  const timeTaken = totalTestSeconds - Math.max(secondsRemaining, 0);

  const answersPayload = activeTestQuestions.map(q => ({
    questionId: q.id,
    selectedOption: userAnswers[q.id] || null
  }));

  try {
    const res = await apiRequest('/aptitude/submit-test', {
      method: 'POST',
      body: JSON.stringify({
        category: currentTestConfig.category,
        difficulty: currentTestConfig.difficulty,
        timeTakenSeconds: timeTaken,
        answers: answersPayload
      })
    });

    if (res && res.success) {
      displayTestResults(res.results, res.detailedReview);
    }
  } catch (err) {
    showToast(err.message, 'error');
  }
}

function displayTestResults(results, detailedReview) {
  document.getElementById('cbtContainer').style.display = 'none';
  const resultsContainer = document.getElementById('testResultsContainer');
  resultsContainer.style.display = 'block';

  // Summary Banner
  document.getElementById('resScorePercent').textContent = `${results.scorePercentage}%`;
  document.getElementById('resCorrectCount').textContent = results.correctCount;
  document.getElementById('resIncorrectCount').textContent = results.incorrectCount;
  document.getElementById('resUnansweredCount').textContent = results.unansweredCount;

  const mins = Math.floor(results.timeTakenSeconds / 60);
  const secs = results.timeTakenSeconds % 60;
  document.getElementById('resTimeTaken').textContent = `${mins}m ${secs}s`;

  // Detailed Question Explanations
  const reviewList = document.getElementById('resDetailedReviewList');
  if (reviewList) {
    reviewList.innerHTML = detailedReview.map(item => {
      let cardClass = item.isCorrect ? 'correct' : item.selectedOption ? 'incorrect' : 'unanswered';
      let statusBadge = item.isCorrect
        ? '<span class="badge badge-success"><i class="fa-solid fa-check"></i> Correct (+5 pts)</span>'
        : item.selectedOption
          ? '<span class="badge badge-danger"><i class="fa-solid fa-xmark"></i> Incorrect</span>'
          : '<span class="badge badge-warning"><i class="fa-solid fa-minus"></i> Unanswered</span>';

      return `
        <div class="review-question-card ${cardClass}">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:1rem;">
            <strong>Question ${item.questionNumber} (${item.subtopic})</strong>
            ${statusBadge}
          </div>
          <div style="font-size:1rem; font-weight:600; margin-bottom:1rem; line-height:1.6;">
            ${item.questionText}
          </div>
          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:0.5rem; margin-bottom:1rem; font-size:0.88rem;">
            <div style="padding:0.5rem 0.75rem; border-radius:6px; background:${item.selectedOption === 'A' ? (item.correctOption === 'A' ? 'var(--success-bg)' : 'var(--error-bg)') : 'var(--bg-hover)'};">
              <strong>A:</strong> ${item.options.A}
            </div>
            <div style="padding:0.5rem 0.75rem; border-radius:6px; background:${item.selectedOption === 'B' ? (item.correctOption === 'B' ? 'var(--success-bg)' : 'var(--error-bg)') : 'var(--bg-hover)'};">
              <strong>B:</strong> ${item.options.B}
            </div>
            <div style="padding:0.5rem 0.75rem; border-radius:6px; background:${item.selectedOption === 'C' ? (item.correctOption === 'C' ? 'var(--success-bg)' : 'var(--error-bg)') : 'var(--bg-hover)'};">
              <strong>C:</strong> ${item.options.C}
            </div>
            <div style="padding:0.5rem 0.75rem; border-radius:6px; background:${item.selectedOption === 'D' ? (item.correctOption === 'D' ? 'var(--success-bg)' : 'var(--error-bg)') : 'var(--bg-hover)'};">
              <strong>D:</strong> ${item.options.D}
            </div>
          </div>
          <div style="font-size:0.85rem; margin-bottom:0.5rem;">
            <strong>Your Choice:</strong> ${item.selectedOption || 'None'} | <strong>Correct Answer:</strong> Option ${item.correctOption}
          </div>
          <div class="review-explanation">
            <strong><i class="fa-solid fa-lightbulb" style="color:var(--warning);"></i> Step-by-Step Explanation:</strong>
            <div style="margin-top:0.4rem; line-height:1.6; white-space:pre-line;">${item.explanation}</div>
          </div>
        </div>
      `;
    }).join('');
  }
}

async function loadTestHistory() {
  const tbody = document.getElementById('aptitudeHistoryTableBody');
  if (!tbody) return;

  try {
    const data = await apiRequest('/aptitude/history');
    if (data && data.success && data.attempts) {
      if (data.attempts.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center; padding:1.5rem;">No aptitude tests taken yet. Start your first mock test!</td></tr>';
        return;
      }

      tbody.innerHTML = data.attempts.map((att, idx) => {
        const dateStr = new Date(att.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
        const badgeClass = att.score_percentage >= 75 ? 'badge-success' : att.score_percentage >= 50 ? 'badge-warning' : 'badge-danger';
        return `
          <tr>
            <td><strong>#${idx + 1}</strong></td>
            <td>${att.category}</td>
            <td>${dateStr}</td>
            <td>${att.correct_answers} / ${att.total_questions}</td>
            <td><span class="badge ${badgeClass}">${att.score_percentage}%</span></td>
            <td>${Math.round(att.time_taken_seconds / 60)} mins</td>
          </tr>
        `;
      }).join('');

      renderAptitudePerformanceChart(data.attempts);
    }
  } catch (err) {
    tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;">History loading...</td></tr>';
  }
}

function renderAptitudePerformanceChart(attempts) {
  const ctx = document.getElementById('aptitudeTrendChart');
  if (!ctx || typeof Chart === 'undefined') return;

  if (aptitudeChart) aptitudeChart.destroy();

  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const reversed = [...attempts].reverse().slice(-10);

  aptitudeChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: reversed.map((_, i) => `Test ${i + 1}`),
      datasets: [{
        label: 'Score Percentage (%)',
        data: reversed.map(a => a.score_percentage),
        borderColor: '#4f46e5',
        backgroundColor: 'rgba(79, 70, 229, 0.15)',
        tension: 0.35,
        fill: true,
        pointRadius: 4
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          min: 0,
          max: 100,
          ticks: { color: isDark ? '#94a3b8' : '#64748b' },
          grid: { color: isDark ? '#1e293b' : '#f1f5f9' }
        },
        x: {
          ticks: { color: isDark ? '#94a3b8' : '#64748b' },
          grid: { display: false }
        }
      }
    }
  });
}

function openTestModalWithCategory(cat) {
  const modal = document.getElementById('testConfigModalOverlay');
  const select = document.getElementById('testModalCategory');
  if (select) select.value = cat;
  if (modal) modal.classList.add('active');
}
