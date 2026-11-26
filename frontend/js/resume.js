/**
 * MediCaps HireReady - Resume Builder & ATS Review JavaScript
 */

let currentResumeState = {
  personal_info: {
    full_name: '',
    email: '',
    phone: '',
    location: '',
    linkedin: '',
    github: '',
    portfolio: '',
    summary: ''
  },
  education: [],
  skills: [],
  projects: [],
  experience: [],
  certifications: [],
  achievements: []
};

document.addEventListener('DOMContentLoaded', async () => {
  if (!window.location.pathname.endsWith('resume.html')) return;

  setupResumeEvents();
  await loadResumeData();
});

function setupResumeEvents() {
  // Input sync bindings for personal info
  const bindInput = (id, field) => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener('input', (e) => {
        currentResumeState.personal_info[field] = e.target.value;
        updateResumePreview();
      });
    }
  };

  bindInput('resInputName', 'full_name');
  bindInput('resInputEmail', 'email');
  bindInput('resInputPhone', 'phone');
  bindInput('resInputLocation', 'location');
  bindInput('resInputLinkedin', 'linkedin');
  bindInput('resInputGithub', 'github');
  bindInput('resInputSummary', 'summary');

  // Skill input add button
  const addSkillBtn = document.getElementById('addSkillBtn');
  const skillInput = document.getElementById('newSkillInput');
  if (addSkillBtn && skillInput) {
    const addSkill = () => {
      const val = skillInput.value.trim();
      if (val && !currentResumeState.skills.includes(val)) {
        currentResumeState.skills.push(val);
        skillInput.value = '';
        renderSkillTags();
        updateResumePreview();
      }
    };
    addSkillBtn.addEventListener('click', addSkill);
    skillInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        addSkill();
      }
    });
  }

  // Add Item buttons (Education, Project, Experience, Certification, Achievement)
  document.getElementById('addEducationBtn')?.addEventListener('click', () => {
    currentResumeState.education.push({ degree: 'Degree / Program', institution: 'College Name', start_year: '2022', end_year: '2026', cgpa: '8.5 CGPA' });
    renderRepeaterForms();
    updateResumePreview();
  });

  document.getElementById('addProjectBtn')?.addEventListener('click', () => {
    currentResumeState.projects.push({ title: 'New Project Title', technologies: 'Tech Stack Used', duration: '2025', description: 'Brief description of project features and measurable outcomes.' });
    renderRepeaterForms();
    updateResumePreview();
  });

  document.getElementById('addExperienceBtn')?.addEventListener('click', () => {
    currentResumeState.experience.push({ role: 'Intern / Apprentice', company: 'Company Name', duration: '3 Months', location: 'City / Remote', description: 'Collaborated on software development and testing.' });
    renderRepeaterForms();
    updateResumePreview();
  });

  // Save Resume Button
  document.getElementById('saveResumeBtn')?.addEventListener('click', saveResumeToServer);

  // AI Resume Review Button
  document.getElementById('runAiReviewBtn')?.addEventListener('click', requestAiResumeReview);

  // Download PDF / Print Button
  document.getElementById('downloadPdfBtn')?.addEventListener('click', () => {
    window.print();
  });
}

async function loadResumeData() {
  try {
    const data = await apiRequest('/resume');
    if (data && data.success && data.resume) {
      const r = data.resume;
      if (r.resume_data) {
        currentResumeState = {
          personal_info: { ...currentResumeState.personal_info, ...(r.resume_data.personal_info || {}) },
          education: r.resume_data.education || [],
          skills: r.resume_data.skills || [],
          projects: r.resume_data.projects || [],
          experience: r.resume_data.experience || [],
          certifications: r.resume_data.certifications || [],
          achievements: r.resume_data.achievements || []
        };
      }

      // Populate form fields
      populateFormFields();
      renderSkillTags();
      renderRepeaterForms();
      updateResumePreview();

      // Display ATS score if exists
      if (r.ats_score) {
        document.getElementById('displayAtsScore').textContent = `${r.ats_score}%`;
      }
      if (r.feedback) {
        displayAtsFeedback(r.feedback);
      }
    }
  } catch (err) {
    console.warn('Resume load notice:', err.message);
  }
}

function populateFormFields() {
  const p = currentResumeState.personal_info;
  const setVal = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.value = val || '';
  };
  setVal('resInputName', p.full_name);
  setVal('resInputEmail', p.email);
  setVal('resInputPhone', p.phone);
  setVal('resInputLocation', p.location);
  setVal('resInputLinkedin', p.linkedin);
  setVal('resInputGithub', p.github);
  setVal('resInputSummary', p.summary);
}

function renderSkillTags() {
  const container = document.getElementById('skillsTagsContainer');
  if (!container) return;

  container.innerHTML = currentResumeState.skills.map((s, idx) => `
    <span class="skill-tag">
      ${s} <span onclick="removeSkill(${idx})">&times;</span>
    </span>
  `).join('');
}

function removeSkill(index) {
  currentResumeState.skills.splice(index, 1);
  renderSkillTags();
  updateResumePreview();
}

function renderRepeaterForms() {
  // Education repeater
  const eduContainer = document.getElementById('educationRepeaterList');
  if (eduContainer) {
    eduContainer.innerHTML = currentResumeState.education.map((item, idx) => `
      <div class="repeater-card">
        <button class="repeater-remove-btn" onclick="removeEducation(${idx})"><i class="fa-solid fa-trash"></i></button>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Degree</label>
            <input type="text" class="form-control" value="${item.degree || ''}" oninput="updateEduField(${idx}, 'degree', this.value)">
          </div>
          <div class="form-group">
            <label class="form-label">Institution / College</label>
            <input type="text" class="form-control" value="${item.institution || ''}" oninput="updateEduField(${idx}, 'institution', this.value)">
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Graduation Year</label>
            <input type="text" class="form-control" value="${item.end_year || ''}" oninput="updateEduField(${idx}, 'end_year', this.value)">
          </div>
          <div class="form-group">
            <label class="form-label">CGPA / Percentage</label>
            <input type="text" class="form-control" value="${item.cgpa || ''}" oninput="updateEduField(${idx}, 'cgpa', this.value)">
          </div>
        </div>
      </div>
    `).join('');
  }

  // Projects repeater
  const projContainer = document.getElementById('projectsRepeaterList');
  if (projContainer) {
    projContainer.innerHTML = currentResumeState.projects.map((item, idx) => `
      <div class="repeater-card">
        <button class="repeater-remove-btn" onclick="removeProject(${idx})"><i class="fa-solid fa-trash"></i></button>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Project Title</label>
            <input type="text" class="form-control" value="${item.title || ''}" oninput="updateProjField(${idx}, 'title', this.value)">
          </div>
          <div class="form-group">
            <label class="form-label">Technologies Used</label>
            <input type="text" class="form-control" value="${item.technologies || ''}" oninput="updateProjField(${idx}, 'technologies', this.value)">
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Description & Outcomes</label>
          <textarea class="form-control" rows="2" oninput="updateProjField(${idx}, 'description', this.value)">${item.description || ''}</textarea>
        </div>
      </div>
    `).join('');
  }

  // Experience repeater
  const expContainer = document.getElementById('experienceRepeaterList');
  if (expContainer) {
    expContainer.innerHTML = currentResumeState.experience.map((item, idx) => `
      <div class="repeater-card">
        <button class="repeater-remove-btn" onclick="removeExperience(${idx})"><i class="fa-solid fa-trash"></i></button>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Role Title</label>
            <input type="text" class="form-control" value="${item.role || ''}" oninput="updateExpField(${idx}, 'role', this.value)">
          </div>
          <div class="form-group">
            <label class="form-label">Company / Organization</label>
            <input type="text" class="form-control" value="${item.company || ''}" oninput="updateExpField(${idx}, 'company', this.value)">
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Summary of Responsibilities</label>
          <textarea class="form-control" rows="2" oninput="updateExpField(${idx}, 'description', this.value)">${item.description || ''}</textarea>
        </div>
      </div>
    `).join('');
  }
}

function updateEduField(idx, field, val) {
  if (currentResumeState.education[idx]) {
    currentResumeState.education[idx][field] = val;
    updateResumePreview();
  }
}

function removeEducation(idx) {
  currentResumeState.education.splice(idx, 1);
  renderRepeaterForms();
  updateResumePreview();
}

function updateProjField(idx, field, val) {
  if (currentResumeState.projects[idx]) {
    currentResumeState.projects[idx][field] = val;
    updateResumePreview();
  }
}

function removeProject(idx) {
  currentResumeState.projects.splice(idx, 1);
  renderRepeaterForms();
  updateResumePreview();
}

function updateExpField(idx, field, val) {
  if (currentResumeState.experience[idx]) {
    currentResumeState.experience[idx][field] = val;
    updateResumePreview();
  }
}

function removeExperience(idx) {
  currentResumeState.experience.splice(idx, 1);
  renderRepeaterForms();
  updateResumePreview();
}

// Live Resume Preview Render
function updateResumePreview() {
  const p = currentResumeState.personal_info;

  // Header Info
  document.getElementById('prevFullName').textContent = p.full_name || 'Your Full Name';

  const contactItems = [];
  if (p.email) contactItems.push(`<span><i class="fa-solid fa-envelope"></i> ${p.email}</span>`);
  if (p.phone) contactItems.push(`<span><i class="fa-solid fa-phone"></i> ${p.phone}</span>`);
  if (p.location) contactItems.push(`<span><i class="fa-solid fa-location-dot"></i> ${p.location}</span>`);
  if (p.linkedin) contactItems.push(`<span><i class="fa-brands fa-linkedin"></i> LinkedIn</span>`);
  if (p.github) contactItems.push(`<span><i class="fa-brands fa-github"></i> GitHub</span>`);

  document.getElementById('prevContactBar').innerHTML = contactItems.join('');

  // Summary
  const summaryEl = document.getElementById('prevSummaryText');
  if (summaryEl) summaryEl.textContent = p.summary || '';

  // Education
  const eduEl = document.getElementById('prevEducationList');
  if (eduEl) {
    eduEl.innerHTML = currentResumeState.education.map(e => `
      <div class="resume-item">
        <div class="resume-item-header">
          <span>${e.degree}</span>
          <span>${e.end_year}</span>
        </div>
        <div class="resume-item-sub">
          <span>${e.institution}</span>
          <span>${e.cgpa}</span>
        </div>
      </div>
    `).join('');
  }

  // Skills
  const skillsEl = document.getElementById('prevSkillsText');
  if (skillsEl) {
    skillsEl.textContent = currentResumeState.skills.join(' • ');
  }

  // Projects
  const projEl = document.getElementById('prevProjectsList');
  if (projEl) {
    projEl.innerHTML = currentResumeState.projects.map(pr => `
      <div class="resume-item">
        <div class="resume-item-header">
          <span>${pr.title}</span>
          <span>${pr.duration || ''}</span>
        </div>
        <div class="resume-item-sub">
          <span>Technologies: ${pr.technologies || ''}</span>
        </div>
        <div class="resume-item-desc">${pr.description || ''}</div>
      </div>
    `).join('');
  }

  // Experience
  const expBlock = document.getElementById('prevExperienceBlock');
  const expEl = document.getElementById('prevExperienceList');
  if (expBlock && expEl) {
    if (currentResumeState.experience.length === 0) {
      expBlock.style.display = 'none';
    } else {
      expBlock.style.display = 'block';
      expEl.innerHTML = currentResumeState.experience.map(ex => `
        <div class="resume-item">
          <div class="resume-item-header">
            <span>${ex.role}</span>
            <span>${ex.duration || ''}</span>
          </div>
          <div class="resume-item-sub">
            <span>${ex.company} (${ex.location || ''})</span>
          </div>
          <div class="resume-item-desc">${ex.description || ''}</div>
        </div>
      `).join('');
    }
  }

  // Quick Checklist Evaluation
  updateResumeChecklist();
}

function updateResumeChecklist() {
  const p = currentResumeState.personal_info;
  const setCheck = (id, valid) => {
    const el = document.getElementById(id);
    if (el) {
      el.innerHTML = valid
        ? '<i class="fa-solid fa-circle-check" style="color:var(--success);"></i>'
        : '<i class="fa-regular fa-circle" style="color:var(--text-light);"></i>';
    }
  };

  setCheck('checkContact', !!(p.email && p.phone));
  setCheck('checkEducation', currentResumeState.education.length > 0);
  setCheck('checkSkills', currentResumeState.skills.length >= 5);
  setCheck('checkProjects', currentResumeState.projects.length >= 2);
  setCheck('checkExperience', currentResumeState.experience.length > 0);
}

async function saveResumeToServer() {
  const btn = document.getElementById('saveResumeBtn');
  try {
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner" style="width:14px;height:14px;"></span> Saving...';

    const res = await apiRequest('/resume/save', {
      method: 'POST',
      body: JSON.stringify({ resumeData: currentResumeState })
    });

    showToast(res.message || 'Resume saved successfully! (+25 pts)', 'success');
    if (res.atsScore) {
      document.getElementById('displayAtsScore').textContent = `${res.atsScore}%`;
    }
    if (res.review) {
      displayAtsFeedback(res.review);
    }
  } catch (err) {
    showToast(err.message, 'error');
  } finally {
    btn.disabled = false;
    btn.innerHTML = '<i class="fa-solid fa-floppy-disk"></i> Save Resume';
  }
}

async function requestAiResumeReview() {
  const btn = document.getElementById('runAiReviewBtn');
  try {
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner" style="width:14px;height:14px;"></span> Analyzing Resume with AI...';

    const res = await apiRequest('/resume/ai-review', {
      method: 'POST',
      body: JSON.stringify({ resumeData: currentResumeState })
    });

    if (res && res.success && res.review) {
      showToast('ATS Resume Evaluation Completed!', 'success');
      document.getElementById('displayAtsScore').textContent = `${res.review.ats_score}%`;
      displayAtsFeedback(res.review);
    }
  } catch (err) {
    showToast(err.message, 'error');
  } finally {
    btn.disabled = false;
    btn.innerHTML = '<i class="fa-solid fa-wand-magic-sparkles"></i> AI Resume Review';
  }
}

function displayAtsFeedback(review) {
  const container = document.getElementById('atsFeedbackCard');
  if (!container) return;

  container.style.display = 'block';

  const strengthsList = document.getElementById('atsStrengthsList');
  if (strengthsList) {
    const list = Array.isArray(review.strengths) ? review.strengths : [];
    strengthsList.innerHTML = list.map(s => `<li><i class="fa-solid fa-check" style="color:var(--success);"></i> ${s}</li>`).join('');
  }

  const tipsList = document.getElementById('atsTipsList');
  if (tipsList) {
    const tips = Array.isArray(review.actionable_tips) ? review.actionable_tips : (review.weaknesses || []);
    tipsList.innerHTML = tips.map(t => `<li><i class="fa-solid fa-arrow-right" style="color:var(--primary);"></i> ${t}</li>`).join('');
  }
}
