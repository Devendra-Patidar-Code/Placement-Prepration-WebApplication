/**
 * MediCaps HireReady - Company Preparation JavaScript
 */

let allCompanies = [];
let currentCompanyFilter = 'All';
let currentSearch = '';

document.addEventListener('DOMContentLoaded', async () => {
  if (!window.location.pathname.endsWith('companies.html')) return;

  setupCompanyEvents();
  await loadCompanies();
});

function setupCompanyEvents() {
  const tierFilter = document.getElementById('companyTierFilter');
  if (tierFilter) {
    tierFilter.addEventListener('change', (e) => {
      currentCompanyFilter = e.target.value;
      filterAndRenderCompanies();
    });
  }

  const searchInput = document.getElementById('companySearchInput');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      currentSearch = e.target.value.toLowerCase().trim();
      filterAndRenderCompanies();
    });
  }

  const closeBtn = document.getElementById('closeCompanyModal');
  const modal = document.getElementById('companyModalOverlay');
  if (closeBtn && modal) {
    closeBtn.addEventListener('click', () => modal.classList.remove('active'));
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.remove('active');
    });
  }
}

async function loadCompanies() {
  const grid = document.getElementById('companiesGrid');
  if (!grid) return;

  try {
    const data = await apiRequest('/companies');
    if (data && data.success && data.companies) {
      allCompanies = data.companies;
      filterAndRenderCompanies();
    }
  } catch (err) {
    grid.innerHTML = '<p style="color:var(--error);">Failed to load company recruitment profiles.</p>';
  }
}

function filterAndRenderCompanies() {
  const grid = document.getElementById('companiesGrid');
  if (!grid) return;

  const filtered = allCompanies.filter(c => {
    const matchTier = currentCompanyFilter === 'All' || c.tier.includes(currentCompanyFilter);
    const matchSearch = !currentSearch || c.name.toLowerCase().includes(currentSearch) || c.tagline.toLowerCase().includes(currentSearch);
    return matchTier && matchSearch;
  });

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="empty-state" style="grid-column: 1 / -1;">
        <i class="fa-solid fa-building"></i>
        <h3>No Companies Found</h3>
        <p>Try searching for another recruiter name or tier filter.</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = filtered.map(c => {
    const isBookmarked = c.is_bookmarked === 1;
    const initial = c.name.charAt(0);

    return `
      <div class="company-card">
        <div>
          <div class="company-header">
            <div class="company-brand-meta">
              <div class="company-avatar-box">${initial}</div>
              <div>
                <div class="company-name">${c.name}</div>
                <div style="font-size:0.75rem; color:var(--text-muted);">${c.tagline || c.tier}</div>
              </div>
            </div>
            <button class="bookmark-btn ${isBookmarked ? 'active' : ''}" onclick="toggleCompanyBookmark(${c.id})" title="Bookmark company">
              <i class="fa-${isBookmarked ? 'solid' : 'regular'} fa-bookmark"></i>
            </button>
          </div>

          <div style="margin: 1rem 0;">
            <span class="company-package"><i class="fa-solid fa-coins"></i> ${c.package_range}</span>
            <span class="badge badge-info" style="margin-left:0.4rem;">${c.tier}</span>
          </div>

          <p class="company-desc">${c.overview || ''}</p>
        </div>

        <button class="btn btn-primary" onclick="openCompanyDossier('${c.slug}')">
          View Recruitment Dossier <i class="fa-solid fa-arrow-right"></i>
        </button>
      </div>
    `;
  }).join('');
}

async function openCompanyDossier(slug) {
  const modal = document.getElementById('companyModalOverlay');
  if (!modal) return;

  try {
    const data = await apiRequest(`/companies/${slug}`);
    if (!data || !data.success || !data.company) return;

    const c = data.company;
    const questions = data.questions || {};

    // Header
    document.getElementById('modalCompanyName').textContent = c.name;
    document.getElementById('modalCompanyTagline').textContent = c.tagline || c.tier;
    document.getElementById('modalCompanyPackage').textContent = `Package Range: ${c.package_range}`;

    // Verified badge check
    const verifiedBadge = document.getElementById('modalVerifiedBadge');
    if (verifiedBadge) {
      if (c.verified_info) {
        verifiedBadge.className = 'verified-pill';
        verifiedBadge.innerHTML = '<i class="fa-solid fa-circle-check"></i> Verified Campus Hiring Pattern';
      } else {
        verifiedBadge.className = 'badge badge-warning';
        verifiedBadge.innerHTML = '<i class="fa-solid fa-circle-info"></i> Sample / Historical Hiring Pattern';
      }
    }

    // Overview
    document.getElementById('modalCompanyOverview').textContent = c.overview;

    // Eligibility
    const eligBox = document.getElementById('modalCompanyEligibility');
    if (eligBox) {
      eligBox.innerHTML = `<pre style="font-family:inherit; white-space:pre-line; color:var(--text-main); font-size:0.9rem;">${c.eligibility_criteria}</pre>`;
    }

    // Selection Process
    const processContainer = document.getElementById('modalSelectionProcess');
    if (processContainer) {
      const rounds = Array.isArray(c.selection_process) ? c.selection_process : [];
      processContainer.innerHTML = rounds.map(r => `
        <div class="round-step-item">
          <div class="round-marker">${r.round}</div>
          <div class="round-info">
            <div class="round-name">${r.name} (${r.duration})</div>
            <div class="round-desc">${r.desc}</div>
          </div>
        </div>
      `).join('');
    }

    // Syllabus & Focus Areas
    document.getElementById('modalAptitudeSyllabus').textContent = c.aptitude_syllabus || 'Standard Quantitative, Verbal and Reasoning Ability.';
    document.getElementById('modalTechnicalFocus').textContent = c.technical_focus || 'Core CS fundamentals, OOP, Data Structures and Database queries.';
    document.getElementById('modalInterviewTips').textContent = c.interview_tips || 'Structure your answers using STAR method; practice live coding.';

    // Questions Lists (Coding, Technical, HR)
    renderCompanyQuestionsList('modalCodingQuestions', questions.coding || []);
    renderCompanyQuestionsList('modalTechnicalQuestions', questions.technical || []);
    renderCompanyQuestionsList('modalHrQuestions', questions.hr || []);

    modal.classList.add('active');
  } catch (err) {
    showToast(err.message, 'error');
  }
}

function renderCompanyQuestionsList(elementId, list) {
  const container = document.getElementById(elementId);
  if (!container) return;

  if (list.length === 0) {
    container.innerHTML = '<p style="color:var(--text-muted); font-size:0.85rem; padding:0.5rem 0;">No questions tagged yet.</p>';
    return;
  }

  container.innerHTML = list.map(q => `
    <div class="cq-item">
      <div class="cq-header" onclick="this.nextElementSibling.classList.toggle('open')">
        <span><strong>[${q.difficulty}]</strong> ${q.question_text}</span>
        <span class="badge badge-warning" style="font-size:0.7rem;">${q.frequency || 'Frequent'}</span>
      </div>
      <div class="cq-body">
        <strong>Recommended Approach / Answer Key:</strong>
        <p style="margin-top:0.4rem; white-space:pre-line;">${q.answer_or_approach}</p>
      </div>
    </div>
  `).join('');
}

async function toggleCompanyBookmark(companyId) {
  try {
    const res = await apiRequest('/companies/bookmark', {
      method: 'POST',
      body: JSON.stringify({ companyId })
    });
    showToast(res.message, 'info');
    await loadCompanies();
  } catch (err) {
    showToast(err.message, 'error');
  }
}
