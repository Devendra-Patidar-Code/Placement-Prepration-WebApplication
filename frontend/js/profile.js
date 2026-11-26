/**
 * MediCaps HireReady - Student Profile & Badges JavaScript
 */

document.addEventListener('DOMContentLoaded', async () => {
  if (!window.location.pathname.endsWith('profile.html')) return;

  setupProfileEvents();
  await loadFullProfile();
  await loadBadges();
});

function setupProfileEvents() {
  const profileForm = document.getElementById('profileDetailsForm');
  if (profileForm) {
    profileForm.addEventListener('submit', handleProfileUpdate);
  }

  const passwordForm = document.getElementById('changePasswordForm');
  if (passwordForm) {
    passwordForm.addEventListener('submit', handleChangePassword);
  }
}

async function loadFullProfile() {
  try {
    const data = await apiRequest('/auth/me');
    if (!data || !data.success || !data.user) return;

    const u = data.user;

    // Header info
    document.getElementById('profileHeaderName').textContent = u.name;
    document.getElementById('profileHeaderEnrollment').textContent = `Enrollment: ${u.enrollment_no}`;
    document.getElementById('profileHeaderBranch').textContent = `${u.branch} | Year ${u.year}, Sem ${u.semester} (${u.section})`;

    const initials = (u.name || 'U').split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();
    document.getElementById('profileHeaderAvatar').textContent = initials;

    // Academic Stats
    document.getElementById('profileCgpaBadge').textContent = u.cgpa ? `${u.cgpa} CGPA` : 'Not set';
    document.getElementById('profileStreakBadge').textContent = `${u.current_streak || 1} Days Streak`;
    document.getElementById('profilePointsBadge').textContent = `${u.points || 50} Points`;

    // Form inputs
    const setVal = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.value = val || '';
    };

    setVal('profInputName', u.name);
    setVal('profInputEmail', u.email);
    setVal('profInputMobile', u.mobile);
    setVal('profInputEnroll', u.enrollment_no);
    setVal('profInputBranch', u.branch);
    setVal('profInputCgpa', u.cgpa);
    setVal('profInputTenth', u.tenth_percent);
    setVal('profInputTwelfth', u.twelfth_percent);
    setVal('profInputBio', u.bio);
    setVal('profInputSkills', u.skills);
    setVal('profInputGithub', u.github_url);
    setVal('profInputLinkedin', u.linkedin_url);
    setVal('profInputPortfolio', u.portfolio_url);
    setVal('profInputRoles', u.preferred_roles);
  } catch (err) {
    showToast(err.message, 'error');
  }
}

async function handleProfileUpdate(e) {
  e.preventDefault();
  const form = e.target;
  const btn = form.querySelector('button[type="submit"]');

  const payload = {
    name: form.name.value.trim(),
    mobile: form.mobile.value.trim(),
    bio: form.bio.value.trim(),
    cgpa: form.cgpa.value ? parseFloat(form.cgpa.value) : null,
    tenth_percent: form.tenth_percent.value ? parseFloat(form.tenth_percent.value) : null,
    twelfth_percent: form.twelfth_percent.value ? parseFloat(form.twelfth_percent.value) : null,
    github_url: form.github_url.value.trim(),
    linkedin_url: form.linkedin_url.value.trim(),
    portfolio_url: form.portfolio_url.value.trim(),
    skills: form.skills.value.trim(),
    preferred_roles: form.preferred_roles.value.trim()
  };

  try {
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner" style="width:14px;height:14px;"></span> Updating...';

    const res = await apiRequest('/user/profile', {
      method: 'PUT',
      body: JSON.stringify(payload)
    });

    showToast(res.message || 'Profile updated successfully!', 'success');
    await loadFullProfile();
  } catch (err) {
    showToast(err.message, 'error');
  } finally {
    btn.disabled = false;
    btn.innerHTML = '<i class="fa-solid fa-floppy-disk"></i> Save Profile Details';
  }
}

async function handleChangePassword(e) {
  e.preventDefault();
  const form = e.target;
  const btn = form.querySelector('button[type="submit"]');

  const currentPassword = form.currentPassword.value;
  const newPassword = form.newPassword.value;
  const confirmPassword = form.confirmPassword.value;

  if (newPassword !== confirmPassword) {
    showToast('New passwords do not match.', 'warning');
    return;
  }

  try {
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner" style="width:14px;height:14px;"></span> Changing...';

    const res = await apiRequest('/user/change-password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword, confirmPassword })
    });

    showToast(res.message || 'Password changed successfully!', 'success');
    form.reset();
  } catch (err) {
    showToast(err.message, 'error');
  } finally {
    btn.disabled = false;
    btn.innerHTML = 'Update Password';
  }
}

async function loadBadges() {
  const grid = document.getElementById('achievementsBadgesGrid');
  if (!grid) return;

  try {
    const data = await apiRequest('/user/achievements');
    if (data && data.success && data.achievements) {
      grid.innerHTML = data.achievements.map(ach => {
        const isUnlocked = ach.is_unlocked;
        return `
          <div class="card" style="text-align:center; padding:1.5rem; opacity:${isUnlocked ? '1' : '0.55'};">
            <div style="width:60px; height:60px; border-radius:50%; background:${isUnlocked ? 'var(--primary-light)' : 'var(--bg-hover)'}; color:${isUnlocked ? 'var(--primary)' : 'var(--text-light)'}; display:flex; align-items:center; justify-content:center; font-size:1.6rem; margin:0 auto 1rem;">
              <i class="fa-solid ${ach.badge_icon}"></i>
            </div>
            <div style="font-weight:700; font-size:0.95rem; margin-bottom:0.25rem;">${ach.title}</div>
            <p style="font-size:0.78rem; color:var(--text-muted); margin-bottom:0.75rem;">${ach.description}</p>
            <span class="badge ${isUnlocked ? 'badge-success' : 'badge-warning'}">
              ${isUnlocked ? '<i class="fa-solid fa-lock-open"></i> Unlocked' : '<i class="fa-solid fa-lock"></i> Locked'}
            </span>
          </div>
        `;
      }).join('');
    }
  } catch (err) {
    grid.innerHTML = '<p style="color:var(--text-muted);">Badges loading...</p>';
  }
}
