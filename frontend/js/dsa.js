/**
 * MediCaps HireReady - DSA Practice Module JavaScript
 * CSP Compliant: No inline event handlers (uses addEventListener & event delegation)
 */

let allQuestions = [];
let currentCategory = 'All';
let currentDifficulty = 'All';
let currentCompany = 'All';
let currentSearch = '';
let activeQuestion = null;

document.addEventListener('DOMContentLoaded', async () => {
  if (!window.location.pathname.endsWith('dsa.html')) return;

  setupEventListeners();
  await loadQuestions();
  await loadProgress();
});

function setupEventListeners() {
  // Category Chips
  const chipBtns = document.querySelectorAll('.chip-btn');
  chipBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      chipBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentCategory = btn.dataset.category || 'All';
      filterAndRenderQuestions();
    });
  });

  // Difficulty Filter
  const diffSelect = document.getElementById('difficultyFilter');
  if (diffSelect) {
    diffSelect.addEventListener('change', (e) => {
      currentDifficulty = e.target.value;
      filterAndRenderQuestions();
    });
  }

  // Company Filter
  const compSelect = document.getElementById('companyFilter');
  if (compSelect) {
    compSelect.addEventListener('change', (e) => {
      currentCompany = e.target.value;
      filterAndRenderQuestions();
    });
  }

  // Search Input
  const searchInput = document.getElementById('dsaSearchInput');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      currentSearch = e.target.value.toLowerCase().trim();
      filterAndRenderQuestions();
    });
  }

  // Modal Close
  const closeBtn = document.getElementById('closeProblemModal');
  const modalOverlay = document.getElementById('problemModalOverlay');
  if (closeBtn && modalOverlay) {
    closeBtn.addEventListener('click', () => modalOverlay.classList.remove('active'));
    modalOverlay.addEventListener('click', (e) => {
      if (e.target === modalOverlay) modalOverlay.classList.remove('active');
    });
  }

  // Solution Code Tabs
  const codeTabBtns = document.querySelectorAll('.code-tab-btn');
  codeTabBtns.forEach(tab => {
    tab.addEventListener('click', () => {
      codeTabBtns.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      renderCodeTemplate(tab.dataset.lang);
    });
  });

  // Mark As Solved Button in Modal
  const markSolvedBtn = document.getElementById('modalMarkSolvedBtn');
  if (markSolvedBtn) {
    markSolvedBtn.addEventListener('click', handleModalMarkSolved);
  }

  // Bookmark Button in Modal
  const bookmarkBtn = document.getElementById('modalBookmarkBtn');
  if (bookmarkBtn) {
    bookmarkBtn.addEventListener('click', handleModalBookmark);
  }

  // Event Delegation for Problem Table (Solve toggle, View details, Bookmark)
  const tbody = document.getElementById('dsaTableBody');
  if (tbody) {
    tbody.addEventListener('click', (e) => {
      const actionEl = e.target.closest('[data-action]');
      if (!actionEl) return;

      const action = actionEl.dataset.action;
      const questionId = parseInt(actionEl.dataset.id, 10);
      if (!questionId) return;

      if (action === 'toggle-solve') {
        const isSolved = actionEl.dataset.solved === 'true';
        toggleQuestionSolved(questionId, isSolved);
      } else if (action === 'view-problem') {
        openProblemModal(questionId);
      } else if (action === 'toggle-bookmark') {
        toggleBookmarkAction(questionId);
      }
    });
  }

  // Event Delegation for Hints Accordion
  const hintsContainer = document.getElementById('modalProblemHints');
  if (hintsContainer) {
    hintsContainer.addEventListener('click', (e) => {
      const header = e.target.closest('.hint-header');
      if (header && header.nextElementSibling) {
        header.nextElementSibling.classList.toggle('open');
      }
    });
  }
}

async function loadQuestions() {
  const tbody = document.getElementById('dsaTableBody');
  if (tbody) {
    tbody.innerHTML = '<tr><td colspan="6" style="text-align:center; padding:2.5rem;"><div class="spinner"></div><p style="margin-top:0.5rem;">Loading DSA Practice Bank...</p></td></tr>';
  }

  try {
    const data = await apiRequest('/dsa/questions');
    if (data && data.success && data.questions) {
      allQuestions = data.questions;
      filterAndRenderQuestions();
    }
  } catch (err) {
    if (tbody) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; color:var(--error); padding:2rem;">Failed to load questions: ${err.message}</td></tr>`;
    }
  }
}

async function loadProgress() {
  try {
    const data = await apiRequest('/dsa/progress');
    if (data && data.success) {
      const solvedCountEl = document.getElementById('dsaTotalSolvedCount');
      if (solvedCountEl) solvedCountEl.textContent = `${data.solvedCount} / ${data.totalCount}`;

      const percentEl = document.getElementById('dsaPercentVal');
      if (percentEl) percentEl.textContent = `${data.percentage}%`;

      const barEl = document.getElementById('dsaProgressBarFill');
      if (barEl) barEl.style.width = `${data.percentage}%`;

      const easyEl = document.getElementById('dsaEasyCount');
      if (easyEl) easyEl.textContent = data.breakdown.easy;

      const medEl = document.getElementById('dsaMedCount');
      if (medEl) medEl.textContent = data.breakdown.medium;

      const hardEl = document.getElementById('dsaHardCount');
      if (hardEl) hardEl.textContent = data.breakdown.hard;
    }
  } catch (e) {}
}

function filterAndRenderQuestions() {
  const tbody = document.getElementById('dsaTableBody');
  if (!tbody) return;

  const filtered = allQuestions.filter(q => {
    const matchCategory = currentCategory === 'All' || q.category === currentCategory;
    const matchDiff = currentDifficulty === 'All' || q.difficulty === currentDifficulty;
    const matchCompany = currentCompany === 'All' || (q.company_tags && q.company_tags.includes(currentCompany));
    const matchSearch = !currentSearch || q.title.toLowerCase().includes(currentSearch) || q.category.toLowerCase().includes(currentSearch);
    return matchCategory && matchDiff && matchCompany && matchSearch;
  });

  if (filtered.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="6">
          <div class="empty-state">
            <i class="fa-solid fa-code"></i>
            <h3>No Questions Found</h3>
            <p>Try clearing filters or searching for another topic or algorithm.</p>
          </div>
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = filtered.map((q, idx) => {
    const isSolved = q.is_solved === 1;
    const isBookmarked = q.is_bookmarked === 1;
    const diffBadge = q.difficulty === 'Easy' ? 'badge-easy' : q.difficulty === 'Medium' ? 'badge-medium' : 'badge-hard';
    const companies = q.company_tags ? q.company_tags.split(',').map(c => `<span class="company-tag">${c.trim()}</span>`).join('') : '';

    return `
      <tr>
        <td style="width: 40px; text-align: center;">
          <i class="fa-solid ${isSolved ? 'fa-circle-check status-icon solved' : 'fa-circle status-icon unsolved'}"
             data-action="toggle-solve"
             data-id="${q.id}"
             data-solved="${isSolved}"
             title="${isSolved ? 'Solved' : 'Mark as solved'}"></i>
        </td>
        <td>
          <a href="javascript:void(0)" class="question-title-link" data-action="view-problem" data-id="${q.id}">
            ${idx + 1}. ${q.title}
          </a>
        </td>
        <td><span class="badge badge-primary">${q.category}</span></td>
        <td><span class="badge ${diffBadge}">${q.difficulty}</span></td>
        <td>${companies || '<span style="color:var(--text-light); font-size:0.75rem;">General Prep</span>'}</td>
        <td style="text-align: right;">
          <button class="bookmark-btn ${isBookmarked ? 'active' : ''}" data-action="toggle-bookmark" data-id="${q.id}" title="Bookmark problem">
            <i class="fa-${isBookmarked ? 'solid' : 'regular'} fa-bookmark"></i>
          </button>
        </td>
      </tr>
    `;
  }).join('');
}

async function openProblemModal(questionId) {
  const modalOverlay = document.getElementById('problemModalOverlay');
  if (!modalOverlay) return;

  try {
    const data = await apiRequest(`/dsa/questions/${questionId}`);
    if (!data || !data.success || !data.question) return;

    activeQuestion = data.question;

    // Header & Meta
    document.getElementById('modalProblemTitle').textContent = activeQuestion.title;
    const diffBadge = document.getElementById('modalProblemDifficulty');
    if (diffBadge) {
      diffBadge.className = `badge ${activeQuestion.difficulty === 'Easy' ? 'badge-easy' : activeQuestion.difficulty === 'Medium' ? 'badge-medium' : 'badge-hard'}`;
      diffBadge.textContent = activeQuestion.difficulty;
    }
    const catBadge = document.getElementById('modalProblemCategory');
    if (catBadge) catBadge.textContent = activeQuestion.category;

    // Description
    document.getElementById('modalProblemDesc').textContent = activeQuestion.description;

    // Examples
    const exContainer = document.getElementById('modalProblemExamples');
    if (exContainer) {
      const examples = Array.isArray(activeQuestion.examples) ? activeQuestion.examples : [];
      exContainer.innerHTML = examples.map((ex, i) => `
        <div class="example-box">
          <strong>Example ${i + 1}:</strong>
          <code><strong>Input:</strong> ${ex.input}</code>
          <code><strong>Output:</strong> ${ex.output}</code>
          ${ex.explanation ? `<div style="font-size:0.8rem; color:var(--text-muted); margin-top:0.3rem;"><strong>Explanation:</strong> ${ex.explanation}</div>` : ''}
        </div>
      `).join('');
    }

    // Constraints
    const constraintsBox = document.getElementById('modalProblemConstraints');
    if (constraintsBox) {
      constraintsBox.innerHTML = `<strong>Constraints:</strong><pre style="margin-top:0.4rem; white-space:pre-line;">${activeQuestion.constraints || 'None specified.'}</pre>`;
    }

    // Hints
    const hintsContainer = document.getElementById('modalProblemHints');
    if (hintsContainer) {
      const hints = Array.isArray(activeQuestion.hints) ? activeQuestion.hints : [];
      if (hints.length > 0) {
        hintsContainer.innerHTML = hints.map((h, i) => `
          <div class="hints-accordion" style="margin-bottom:0.5rem;">
            <div class="hint-header" data-action="toggle-hint">
              <span><i class="fa-regular fa-lightbulb"></i> Hint ${i + 1}</span>
              <i class="fa-solid fa-chevron-down"></i>
            </div>
            <div class="hint-content">${h}</div>
          </div>
        `).join('');
      } else {
        hintsContainer.innerHTML = '<p style="font-size:0.82rem; color:var(--text-light);">No hints for this problem.</p>';
      }
    }

    // Solution Approach
    const solBox = document.getElementById('modalProblemSolution');
    if (solBox) {
      solBox.innerHTML = activeQuestion.solution_approach 
        ? `<div style="font-size:0.9rem; line-height:1.7; white-space:pre-line;">${activeQuestion.solution_approach}</div>`
        : '<p style="color:var(--text-muted);">Approach explanation available upon solving.</p>';
    }

    // Reset code tab to C++
    renderCodeTemplate('cpp');

    // Notes textarea
    const notesArea = document.getElementById('modalProblemNotes');
    if (notesArea) {
      notesArea.value = activeQuestion.user_notes || '';
    }

    // Update Action Buttons State
    const markBtn = document.getElementById('modalMarkSolvedBtn');
    if (markBtn) {
      if (activeQuestion.is_solved === 1) {
        markBtn.className = 'btn btn-success';
        markBtn.innerHTML = '<i class="fa-solid fa-circle-check"></i> Solved';
      } else {
        markBtn.className = 'btn btn-primary';
        markBtn.innerHTML = '<i class="fa-regular fa-circle-check"></i> Mark as Solved';
      }
    }

    const bookmarkBtn = document.getElementById('modalBookmarkBtn');
    if (bookmarkBtn) {
      bookmarkBtn.className = `btn btn-secondary ${activeQuestion.is_bookmarked === 1 ? 'active' : ''}`;
      bookmarkBtn.innerHTML = `<i class="fa-${activeQuestion.is_bookmarked === 1 ? 'solid' : 'regular'} fa-bookmark"></i> ${activeQuestion.is_bookmarked === 1 ? 'Bookmarked' : 'Bookmark'}`;
    }

    modalOverlay.classList.add('active');
  } catch (err) {
    showToast(err.message, 'error');
  }
}

function renderCodeTemplate(lang) {
  const codeBox = document.getElementById('modalCodeSnippet');
  if (!codeBox || !activeQuestion) return;

  const templates = activeQuestion.code_templates || {};
  const code = templates[lang] || `// Solution starter in ${lang.toUpperCase()}\n// Write your solution logic here`;
  codeBox.textContent = code;
}

async function handleModalMarkSolved() {
  if (!activeQuestion) return;
  const notes = document.getElementById('modalProblemNotes')?.value || '';
  const newStatus = activeQuestion.is_solved === 1 ? 'attempted' : 'solved';

  try {
    const res = await apiRequest('/dsa/mark-solved', {
      method: 'POST',
      body: JSON.stringify({
        questionId: activeQuestion.id,
        status: newStatus,
        notes
      })
    });

    showToast(res.message || 'Progress updated!', 'success');
    activeQuestion.is_solved = newStatus === 'solved' ? 1 : 0;

    // Refresh questions list & progress in background
    await loadQuestions();
    await loadProgress();

    // Update modal button state
    const markBtn = document.getElementById('modalMarkSolvedBtn');
    if (markBtn) {
      if (activeQuestion.is_solved === 1) {
        markBtn.className = 'btn btn-success';
        markBtn.innerHTML = '<i class="fa-solid fa-circle-check"></i> Solved';
      } else {
        markBtn.className = 'btn btn-primary';
        markBtn.innerHTML = '<i class="fa-regular fa-circle-check"></i> Mark as Solved';
      }
    }
  } catch (err) {
    showToast(err.message, 'error');
  }
}

async function toggleQuestionSolved(questionId, currentSolved) {
  try {
    const res = await apiRequest('/dsa/mark-solved', {
      method: 'POST',
      body: JSON.stringify({
        questionId,
        status: currentSolved ? 'attempted' : 'solved'
      })
    });
    showToast(res.message, 'success');
    await loadQuestions();
    await loadProgress();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

async function handleModalBookmark() {
  if (!activeQuestion) return;
  await toggleBookmarkAction(activeQuestion.id);
  activeQuestion.is_bookmarked = activeQuestion.is_bookmarked === 1 ? 0 : 1;
  const bookmarkBtn = document.getElementById('modalBookmarkBtn');
  if (bookmarkBtn) {
    bookmarkBtn.className = `btn btn-secondary ${activeQuestion.is_bookmarked === 1 ? 'active' : ''}`;
    bookmarkBtn.innerHTML = `<i class="fa-${activeQuestion.is_bookmarked === 1 ? 'solid' : 'regular'} fa-bookmark"></i> ${activeQuestion.is_bookmarked === 1 ? 'Bookmarked' : 'Bookmark'}`;
  }
}

async function toggleBookmarkAction(questionId) {
  try {
    const res = await apiRequest('/dsa/bookmark', {
      method: 'POST',
      body: JSON.stringify({ questionId })
    });
    showToast(res.message, 'info');
    await loadQuestions();
  } catch (err) {
    showToast(err.message, 'error');
  }
}
