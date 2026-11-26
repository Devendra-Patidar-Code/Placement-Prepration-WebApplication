/**
 * MediCaps HireReady - Dashboard Controller (Charts, Readiness, Streaks)
 */

let readinessDoughnutChart = null;
let weeklyActivityChart = null;

document.addEventListener('DOMContentLoaded', async () => {
  if (!window.location.pathname.endsWith('dashboard.html')) return;

  await loadDashboardData();
  await loadReadinessData();
  await loadDailyChallenge();
  await loadUpcomingDrives();
  await loadLeaderboard();
  await loadRecentActivities();
});

async function loadDashboardData() {
  const user = getStoredUser();
  if (user) {
    const welcomeName = document.getElementById('welcomeStudentName');
    if (welcomeName) welcomeName.textContent = user.name || 'Scholar';

    const branchText = document.getElementById('welcomeStudentBranch');
    if (branchText) {
      branchText.textContent = `${user.branch || 'CSE'} | Year ${user.year || 4}, Sem ${user.semester || 7} (${user.section || 'A'})`;
    }
  }

  // Load DSA progress summary
  try {
    const dsaData = await apiRequest('/dsa/progress');
    if (dsaData && dsaData.success) {
      const solvedEl = document.getElementById('statDsaSolved');
      if (solvedEl) solvedEl.textContent = dsaData.solvedCount;

      const subtextEl = document.getElementById('statDsaSubtext');
      if (subtextEl) subtextEl.textContent = `Target: 20 problems (${dsaData.percentage}%)`;
    }
  } catch (e) {}

  // Load Aptitude test average
  try {
    const aptHistory = await apiRequest('/aptitude/history');
    if (aptHistory && aptHistory.success && aptHistory.attempts) {
      const attempts = aptHistory.attempts;
      const countEl = document.getElementById('statAptitudeTests');
      if (countEl) countEl.textContent = attempts.length;

      if (attempts.length > 0) {
        const avg = Math.round(attempts.reduce((acc, a) => acc + parseFloat(a.score_percentage), 0) / attempts.length);
        const subtextEl = document.getElementById('statAptitudeSubtext');
        if (subtextEl) subtextEl.textContent = `Avg Score: ${avg}%`;
      }
    }
  } catch (e) {}

  // Load Mock Interview summary
  try {
    const interviewHistory = await apiRequest('/interview/history');
    if (interviewHistory && interviewHistory.success && interviewHistory.sessions) {
      const sessions = interviewHistory.sessions;
      const countEl = document.getElementById('statInterviewCount');
      if (countEl) countEl.textContent = sessions.length;

      if (sessions.length > 0) {
        const avg = (sessions.reduce((acc, s) => acc + parseFloat(s.average_score || 0), 0) / sessions.length).toFixed(1);
        const subtextEl = document.getElementById('statInterviewSubtext');
        if (subtextEl) subtextEl.textContent = `Avg Score: ${avg} / 10`;
      }
    }
  } catch (e) {}

  // Load Streak
  try {
    const streakData = await apiRequest('/challenges/my-streak');
    if (streakData && streakData.success && streakData.streak) {
      const s = streakData.streak;
      const streakEl = document.getElementById('statStreakDays');
      if (streakEl) streakEl.textContent = `${s.current_streak} Days`;

      const pointsEl = document.getElementById('statStreakPoints');
      if (pointsEl) pointsEl.textContent = `${s.points} Pts earned`;
    }
  } catch (e) {}
}

async function loadReadinessData() {
  try {
    const data = await apiRequest('/readiness');
    if (!data || !data.success || !data.readiness) return;

    const r = data.readiness;

    // Overall Readiness %
    const overallPercentEl = document.getElementById('overallReadinessPercent');
    if (overallPercentEl) overallPercentEl.textContent = `${r.overall_readiness}%`;

    // Category Progress Bars
    if (r.breakdown) {
      updateProgressBar('dsaProgressBar', 'dsaProgressLabel', r.breakdown.dsa?.score || 0);
      updateProgressBar('aptitudeProgressBar', 'aptitudeProgressLabel', r.breakdown.aptitude?.score || 0);
      updateProgressBar('interviewProgressBar', 'interviewProgressLabel', r.breakdown.interview?.score || 0);
      updateProgressBar('resumeProgressBar', 'resumeProgressLabel', r.breakdown.resume?.score || 0);
    }

    // Strengths & Weak Areas
    const strengthsContainer = document.getElementById('readinessStrengthsList');
    if (strengthsContainer && r.strengths) {
      strengthsContainer.innerHTML = r.strengths.map(s => `
        <li style="display:flex; align-items:center; gap:0.5rem; margin-bottom:0.4rem; font-size:0.85rem;">
          <i class="fa-solid fa-circle-check" style="color:var(--success);"></i> ${s}
        </li>
      `).join('');
    }

    const weakContainer = document.getElementById('readinessWeakList');
    if (weakContainer && r.weak_areas) {
      weakContainer.innerHTML = r.weak_areas.map(w => `
        <li style="display:flex; align-items:center; gap:0.5rem; margin-bottom:0.4rem; font-size:0.85rem;">
          <i class="fa-solid fa-triangle-exclamation" style="color:var(--warning);"></i> ${w}
        </li>
      `).join('');
    }

    // Recommended Modules
    const recContainer = document.getElementById('recommendedModulesList');
    if (recContainer && r.recommended_next_steps) {
      recContainer.innerHTML = r.recommended_next_steps.map(step => `
        <div class="card" style="padding:1rem; margin-bottom:0.75rem; display:flex; justify-content:space-between; align-items:center;">
          <div>
            <div style="font-weight:700; font-size:0.9rem; color:var(--text-main);">${step.title}</div>
            <div style="font-size:0.78rem; color:var(--text-muted);">${step.description || ''}</div>
          </div>
          <a href="${step.actionUrl}" class="btn btn-primary btn-sm">Start <i class="fa-solid fa-arrow-right"></i></a>
        </div>
      `).join('');
    }

    // Render Chart.js Doughnut for Readiness
    renderReadinessChart(r.overall_readiness);
    renderWeeklyActivityChart();
  } catch (err) {
    console.warn('Readiness load notice:', err.message);
  }
}

function updateProgressBar(barId, labelId, value) {
  const bar = document.getElementById(barId);
  const label = document.getElementById(labelId);
  if (bar) bar.style.width = `${value}%`;
  if (label) label.textContent = `${value}%`;
}

function renderReadinessChart(score) {
  const ctx = document.getElementById('readinessDoughnutChart');
  if (!ctx || typeof Chart === 'undefined') return;

  if (readinessDoughnutChart) readinessDoughnutChart.destroy();

  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const remaining = 100 - score;

  readinessDoughnutChart = new Chart(ctx, {
    type: 'doughnut',
    data: {
      datasets: [{
        data: [score, remaining],
        backgroundColor: [
          score >= 75 ? '#10b981' : score >= 50 ? '#4f46e5' : '#f59e0b',
          isDark ? '#1e293b' : '#e2e8f0'
        ],
        borderWidth: 0
      }]
    },
    options: {
      cutout: '80%',
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        tooltip: { enabled: false }
      }
    }
  });
}

function renderWeeklyActivityChart() {
  const ctx = document.getElementById('weeklyActivityChart');
  if (!ctx || typeof Chart === 'undefined') return;

  if (weeklyActivityChart) weeklyActivityChart.destroy();

  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  weeklyActivityChart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [
        {
          label: 'DSA Solved',
          data: [2, 3, 1, 4, 2, 5, 3],
          backgroundColor: '#4f46e5',
          borderRadius: 6
        },
        {
          label: 'Aptitude Tests',
          data: [1, 2, 0, 1, 1, 2, 1],
          backgroundColor: '#3b82f6',
          borderRadius: 6
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: isDark ? '#94a3b8' : '#64748b' }
        },
        y: {
          beginAtZero: true,
          ticks: {
            stepSize: 1,
            color: isDark ? '#94a3b8' : '#64748b'
          },
          grid: { color: isDark ? '#1e293b' : '#f1f5f9' }
        }
      },
      plugins: {
        legend: {
          labels: { color: isDark ? '#f8fafc' : '#0f172a' }
        }
      }
    }
  });
}

async function loadDailyChallenge() {
  const card = document.getElementById('dailyChallengeCard');
  if (!card) return;

  try {
    const data = await apiRequest('/challenges/today');
    if (data && data.success && data.challenge) {
      const c = data.challenge;
      const titleEl = document.getElementById('dailyChallengeTitle');
      const descEl = document.getElementById('dailyChallengeDesc');
      const dsaEl = document.getElementById('dailyChallengeDsa');
      const aptEl = document.getElementById('dailyChallengeApt');
      const actionBtn = document.getElementById('completeChallengeBtn');

      if (titleEl) titleEl.textContent = c.title;
      if (descEl) descEl.textContent = c.description;
      if (dsaEl) dsaEl.textContent = `DSA: ${c.dsa_title || 'Two Sum'} (${c.dsa_difficulty || 'Easy'})`;
      if (aptEl) aptEl.textContent = `Aptitude: ${c.apt_category || 'Quantitative'} Practice`;

      if (actionBtn) {
        if (c.isCompleted) {
          actionBtn.disabled = true;
          actionBtn.innerHTML = '<i class="fa-solid fa-circle-check"></i> Completed Today (+30 pts)';
          actionBtn.className = 'btn btn-secondary btn-sm';
        } else {
          actionBtn.disabled = false;
          actionBtn.onclick = async () => {
            try {
              actionBtn.disabled = true;
              actionBtn.innerHTML = '<span class="spinner" style="width:14px;height:14px;"></span> Updating...';
              const res = await apiRequest('/challenges/complete', {
                method: 'POST',
                body: JSON.stringify({ challengeId: c.id })
              });
              showToast(res.message || 'Daily Challenge Complete!', 'success');
              await loadDashboardData();
              await loadDailyChallenge();
            } catch (err) {
              showToast(err.message, 'error');
              actionBtn.disabled = false;
            }
          };
        }
      }
    }
  } catch (err) {
    console.warn('Daily challenge load notice:', err.message);
  }
}

async function loadUpcomingDrives() {
  const container = document.getElementById('upcomingDrivesList');
  if (!container) return;

  try {
    const data = await apiRequest('/drives');
    if (data && data.success && data.drives) {
      if (data.drives.length === 0) {
        container.innerHTML = '<div class="empty-state"><p>No upcoming placement drives at this moment.</p></div>';
        return;
      }

      container.innerHTML = data.drives.map(d => {
        const dateStr = new Date(d.drive_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
        return `
          <div class="drive-card">
            <div class="drive-header">
              <span class="drive-company">${d.company_name}</span>
              <span class="badge badge-primary">${d.package_ctc}</span>
            </div>
            <div class="drive-role">${d.role_title}</div>
            <div class="drive-meta">
              <span><i class="fa-regular fa-calendar"></i> Drive: ${dateStr}</span>
              <span><i class="fa-solid fa-location-dot"></i> ${d.venue_or_link}</span>
            </div>
            <div style="font-size:0.75rem; color:var(--text-muted); margin-top:0.25rem;">
              <strong>Eligibility:</strong> ${d.eligibility}
            </div>
          </div>
        `;
      }).join('');
    }
  } catch (err) {
    container.innerHTML = '<p style="color:var(--text-muted); font-size:0.85rem;">Drives information available soon.</p>';
  }
}

async function loadLeaderboard() {
  const tbody = document.getElementById('leaderboardTableBody');
  if (!tbody) return;

  try {
    const data = await apiRequest('/challenges/leaderboard');
    if (data && data.success && data.leaderboard) {
      if (data.leaderboard.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;">No students on leaderboard yet.</td></tr>';
        return;
      }

      tbody.innerHTML = data.leaderboard.map((student, idx) => {
        const rank = idx + 1;
        const rankClass = rank === 1 ? 'rank-1' : rank === 2 ? 'rank-2' : rank === 3 ? 'rank-3' : '';
        return `
          <tr>
            <td><div class="rank-pill ${rankClass}">${rank}</div></td>
            <td>
              <div style="font-weight:700;">${student.name}</div>
              <div style="font-size:0.75rem; color:var(--text-muted);">${student.enrollment_no}</div>
            </td>
            <td>${student.branch}</td>
            <td><strong>${student.dsa_solved}</strong> solved</td>
            <td><span class="badge badge-success"><i class="fa-solid fa-trophy"></i> ${student.points} pts</span></td>
          </tr>
        `;
      }).join('');
    }
  } catch (err) {
    tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;">Leaderboard data loading...</td></tr>';
  }
}

async function loadRecentActivities() {
  const container = document.getElementById('recentActivityList');
  if (!container) return;

  try {
    const data = await apiRequest('/user/activities');
    if (data && data.success && data.activities) {
      if (data.activities.length === 0) {
        container.innerHTML = '<div class="empty-state" style="padding:1.5rem;"><p>No recent activity yet. Start by solving a DSA question or taking a mock test!</p></div>';
        return;
      }

      container.innerHTML = data.activities.map(act => {
        const timeAgo = formatTimeAgo(act.created_at);
        let icon = 'fa-clock';
        if (act.activity_type.includes('dsa')) icon = 'fa-code';
        else if (act.activity_type.includes('aptitude')) icon = 'fa-brain';
        else if (act.activity_type.includes('interview')) icon = 'fa-microphone';
        else if (act.activity_type.includes('resume')) icon = 'fa-file-lines';

        return `
          <div class="activity-item">
            <div class="activity-icon"><i class="fa-solid ${icon}"></i></div>
            <div class="activity-content">
              <div class="activity-text">${act.description}</div>
              <div class="activity-time">${timeAgo}</div>
            </div>
          </div>
        `;
      }).join('');
    }
  } catch (err) {
    container.innerHTML = '<p style="color:var(--text-muted); font-size:0.85rem;">Recent activities unavailable.</p>';
  }
}

function formatTimeAgo(dateString) {
  const date = new Date(dateString);
  const seconds = Math.floor((new Date() - date) / 1000);
  if (seconds < 60) return 'Just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}
