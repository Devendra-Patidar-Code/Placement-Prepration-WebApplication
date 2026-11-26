/**
 * MediCaps HireReady - Admin Panel Management JavaScript
 */

document.addEventListener('DOMContentLoaded', async () => {
  if (!window.location.pathname.endsWith('admin.html')) return;

  setupAdminTabs();
  setupAdminForms();
  await loadAdminStats();
  await loadAdminStudents();
  await loadAdminDsa();
  await loadAdminAptitude();
  await loadAdminCompanies();
  await loadAdminDrives();
  await loadAdminLogs();
});

function setupAdminTabs() {
  const tabBtns = document.querySelectorAll('.admin-tab-btn');
  const panes = document.querySelectorAll('.admin-pane');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => b.classList.remove('active'));
      panes.forEach(p => p.classList.remove('active'));

      btn.classList.add('active');
      const targetPane = document.getElementById(btn.dataset.pane);
      if (targetPane) targetPane.classList.add('active');
    });
  });
}

function setupAdminForms() {
  // Add DSA Question Form
  document.getElementById('createDsaForm')?.addEventListener('submit', handleCreateDsa);

  // Add Aptitude Question Form
  document.getElementById('createAptitudeForm')?.addEventListener('submit', handleCreateAptitude);

  // Add Company Form
  document.getElementById('createCompanyForm')?.addEventListener('submit', handleCreateCompany);

  // Add Drive Form
  document.getElementById('createDriveForm')?.addEventListener('submit', handleCreateDrive);

  // Student Search
  document.getElementById('adminStudentSearch')?.addEventListener('input', (e) => {
    loadAdminStudents(e.target.value.trim());
  });
}

async function loadAdminStats() {
  try {
    const data = await apiRequest('/admin/stats');
    if (data && data.success && data.stats) {
      const s = data.stats;
      document.getElementById('statTotalStudents').textContent = s.totalStudents;
      document.getElementById('statTotalDsa').textContent = s.totalDsaQuestions;
      document.getElementById('statTotalApt').textContent = s.totalAptitudeQuestions;
      document.getElementById('statTotalCompanies').textContent = s.totalCompanies;
      document.getElementById('statTotalTests').textContent = s.totalAptitudeTests;
      document.getElementById('statTotalInterviews').textContent = s.totalInterviewSessions;
    }
  } catch (err) {
    console.warn('Admin stats load notice:', err.message);
  }
}

async function loadAdminStudents(search = '') {
  const tbody = document.getElementById('adminStudentsTableBody');
  if (!tbody) return;

  try {
    const url = search ? `/admin/students?search=${encodeURIComponent(search)}` : '/admin/students';
    const data = await apiRequest(url);

    if (data && data.success && data.students) {
      if (data.students.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center; padding:1.5rem;">No registered students found.</td></tr>';
        return;
      }

      tbody.innerHTML = data.students.map(st => `
        <tr>
          <td>
            <div style="font-weight:700;">${st.name}</div>
            <div style="font-size:0.75rem; color:var(--text-muted);">${st.email}</div>
          </td>
          <td>${st.enrollment_no}</td>
          <td>${st.branch} (Y${st.year})</td>
          <td><strong>${st.dsa_solved}</strong> Solved</td>
          <td><span class="badge badge-success">${st.points} Pts</span></td>
          <td>
            <button class="btn btn-danger btn-sm" onclick="deleteStudentAccount(${st.id}, '${st.name}')">
              <i class="fa-solid fa-trash"></i>
            </button>
          </td>
        </tr>
      `).join('');
    }
  } catch (err) {
    tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;">Failed to load students.</td></tr>';
  }
}

async function deleteStudentAccount(id, name) {
  if (confirm(`Are you sure you want to delete the student account for "${name}"? This action is permanent.`)) {
    try {
      const res = await apiRequest(`/admin/students/${id}`, { method: 'DELETE' });
      showToast(res.message, 'success');
      await loadAdminStudents();
      await loadAdminStats();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }
}

async function loadAdminDsa() {
  const tbody = document.getElementById('adminDsaTableBody');
  if (!tbody) return;

  try {
    const data = await apiRequest('/dsa/questions');
    if (data && data.success && data.questions) {
      tbody.innerHTML = data.questions.map(q => `
        <tr>
          <td><strong>#${q.id}</strong></td>
          <td><span style="font-weight:600;">${q.title}</span></td>
          <td><span class="badge badge-primary">${q.category}</span></td>
          <td><span class="badge ${q.difficulty === 'Easy' ? 'badge-easy' : q.difficulty === 'Medium' ? 'badge-medium' : 'badge-hard'}">${q.difficulty}</span></td>
          <td>${q.company_tags || 'General'}</td>
          <td>
            <button class="btn btn-danger btn-sm" onclick="deleteDsaQuestion(${q.id})">
              <i class="fa-solid fa-trash"></i>
            </button>
          </td>
        </tr>
      `).join('');
    }
  } catch (e) {}
}

async function handleCreateDsa(e) {
  e.preventDefault();
  const form = e.target;
  const payload = {
    title: form.title.value.trim(),
    category: form.category.value,
    difficulty: form.difficulty.value,
    company_tags: form.company_tags.value.trim(),
    description: form.description.value.trim(),
    constraints: form.constraints.value.trim(),
    solution_approach: form.solution_approach.value.trim()
  };

  try {
    const res = await apiRequest('/admin/dsa', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    showToast(res.message || 'DSA Question added!', 'success');
    form.reset();
    document.getElementById('createDsaModal')?.classList.remove('active');
    await loadAdminDsa();
    await loadAdminStats();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

async function deleteDsaQuestion(id) {
  if (confirm(`Delete DSA question #${id}?`)) {
    try {
      const res = await apiRequest(`/admin/dsa/${id}`, { method: 'DELETE' });
      showToast(res.message, 'success');
      await loadAdminDsa();
      await loadAdminStats();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }
}

async function loadAdminAptitude() {
  const tbody = document.getElementById('adminAptitudeTableBody');
  if (!tbody) return;

  try {
    // Generate sample test to fetch questions or endpoint
    const data = await apiRequest('/aptitude/generate-test', {
      method: 'POST',
      body: JSON.stringify({ questionCount: 20 })
    });
    if (data && data.success && data.questions) {
      tbody.innerHTML = data.questions.map(q => `
        <tr>
          <td><strong>#${q.id}</strong></td>
          <td><span class="badge badge-primary">${q.category}</span></td>
          <td>${q.subtopic || ''}</td>
          <td>${q.question_text.slice(0, 50)}...</td>
          <td><span class="badge badge-info">${q.difficulty}</span></td>
          <td>
            <button class="btn btn-danger btn-sm" onclick="deleteAptQuestion(${q.id})">
              <i class="fa-solid fa-trash"></i>
            </button>
          </td>
        </tr>
      `).join('');
    }
  } catch (e) {}
}

async function handleCreateAptitude(e) {
  e.preventDefault();
  const form = e.target;
  const payload = {
    category: form.category.value,
    subtopic: form.subtopic.value.trim(),
    difficulty: form.difficulty.value,
    question_text: form.question_text.value.trim(),
    option_a: form.option_a.value.trim(),
    option_b: form.option_b.value.trim(),
    option_c: form.option_c.value.trim(),
    option_d: form.option_d.value.trim(),
    correct_option: form.correct_option.value,
    explanation: form.explanation.value.trim()
  };

  try {
    const res = await apiRequest('/admin/aptitude', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    showToast(res.message || 'Aptitude Question created!', 'success');
    form.reset();
    document.getElementById('createAptitudeModal')?.classList.remove('active');
    await loadAdminAptitude();
    await loadAdminStats();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

async function deleteAptQuestion(id) {
  if (confirm(`Delete Aptitude question #${id}?`)) {
    try {
      const res = await apiRequest(`/admin/aptitude/${id}`, { method: 'DELETE' });
      showToast(res.message, 'success');
      await loadAdminAptitude();
      await loadAdminStats();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }
}

async function loadAdminCompanies() {
  const tbody = document.getElementById('adminCompaniesTableBody');
  if (!tbody) return;

  try {
    const data = await apiRequest('/companies');
    if (data && data.success && data.companies) {
      tbody.innerHTML = data.companies.map(c => `
        <tr>
          <td><strong>#${c.id}</strong></td>
          <td><strong>${c.name}</strong></td>
          <td><span class="badge badge-primary">${c.tier}</span></td>
          <td>${c.package_range}</td>
          <td><span class="badge badge-success">Verified</span></td>
          <td>
            <button class="btn btn-danger btn-sm" onclick="deleteCompanyRecruiter(${c.id})">
              <i class="fa-solid fa-trash"></i>
            </button>
          </td>
        </tr>
      `).join('');
    }
  } catch (e) {}
}

async function handleCreateCompany(e) {
  e.preventDefault();
  const form = e.target;
  const payload = {
    name: form.name.value.trim(),
    tier: form.tier.value,
    package_range: form.package_range.value.trim(),
    overview: form.overview.value.trim(),
    eligibility_criteria: form.eligibility_criteria.value.trim()
  };

  try {
    const res = await apiRequest('/admin/companies', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    showToast(res.message || 'Company recruiter added!', 'success');
    form.reset();
    document.getElementById('createCompanyModal')?.classList.remove('active');
    await loadAdminCompanies();
    await loadAdminStats();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

async function deleteCompanyRecruiter(id) {
  if (confirm(`Delete company profile #${id}?`)) {
    try {
      const res = await apiRequest(`/admin/companies/${id}`, { method: 'DELETE' });
      showToast(res.message, 'success');
      await loadAdminCompanies();
      await loadAdminStats();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }
}

async function loadAdminDrives() {
  const tbody = document.getElementById('adminDrivesTableBody');
  if (!tbody) return;

  try {
    const data = await apiRequest('/drives');
    if (data && data.success && data.drives) {
      tbody.innerHTML = data.drives.map(d => {
        const dateStr = new Date(d.drive_date).toLocaleDateString();
        return `
          <tr>
            <td><strong>#${d.id}</strong></td>
            <td><strong>${d.company_name}</strong></td>
            <td>${d.role_title}</td>
            <td>${d.package_ctc}</td>
            <td>${dateStr}</td>
            <td>
              <button class="btn btn-danger btn-sm" onclick="deletePlacementDrive(${d.id})">
                <i class="fa-solid fa-trash"></i>
              </button>
            </td>
          </tr>
        `;
      }).join('');
    }
  } catch (e) {}
}

async function handleCreateDrive(e) {
  e.preventDefault();
  const form = e.target;
  const payload = {
    company_name: form.company_name.value.trim(),
    role_title: form.role_title.value.trim(),
    package_ctc: form.package_ctc.value.trim(),
    drive_date: form.drive_date.value,
    eligibility: form.eligibility.value.trim(),
    venue_or_link: form.venue_or_link.value.trim()
  };

  try {
    const res = await apiRequest('/admin/drives', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    showToast(res.message || 'Placement drive scheduled!', 'success');
    form.reset();
    document.getElementById('createDriveModal')?.classList.remove('active');
    await loadAdminDrives();
    await loadAdminStats();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

async function deletePlacementDrive(id) {
  if (confirm(`Delete placement drive #${id}?`)) {
    try {
      const res = await apiRequest(`/admin/drives/${id}`, { method: 'DELETE' });
      showToast(res.message, 'success');
      await loadAdminDrives();
      await loadAdminStats();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }
}

async function loadAdminLogs() {
  const container = document.getElementById('adminLogsList');
  if (!container) return;

  try {
    const data = await apiRequest('/admin/logs');
    if (data && data.success && data.logs) {
      container.innerHTML = data.logs.map(log => {
        const timeStr = new Date(log.created_at).toLocaleString();
        return `
          <div style="padding:0.75rem 1rem; border-bottom:1px solid var(--border-light); font-size:0.85rem; display:flex; justify-content:space-between; align-items:center;">
            <div>
              <strong>${log.user_name}</strong> (${log.enrollment_no}): ${log.description}
            </div>
            <span style="color:var(--text-light); font-size:0.78rem;">${timeStr}</span>
          </div>
        `;
      }).join('');
    }
  } catch (e) {}
}
