/**
 * MediCaps HireReady - Authentication & Route Guard
 */

document.addEventListener('DOMContentLoaded', async () => {
  const currentPath = window.location.pathname;
  const isLoginPage = currentPath.endsWith('login.html');
  const isSignupPage = currentPath.endsWith('signup.html');
  const isLandingPage = currentPath.endsWith('index.html') || currentPath === '/' || currentPath.endsWith('/');
  const isAdminPage = currentPath.endsWith('admin.html');

  const token = getToken();
  let currentUser = getStoredUser();

  // If on login/signup page and already logged in, redirect to dashboard
  if ((isLoginPage || isSignupPage) && token && currentUser) {
    window.location.href = currentUser.role === 'admin' ? 'admin.html' : 'dashboard.html';
    return;
  }

  // If on protected page without token, redirect to login
  if (!isLoginPage && !isSignupPage && !isLandingPage) {
    if (!token) {
      window.location.href = 'login.html';
      return;
    }

    // Refresh user profile details
    try {
      const data = await apiRequest('/auth/me');
      if (data && data.user) {
        currentUser = data.user;
        setStoredUser(currentUser);
      }
    } catch (err) {
      console.warn('Profile refresh check notice:', err.message);
    }

    // If on admin page, enforce admin role
    if (isAdminPage && currentUser && currentUser.role !== 'admin') {
      showToast('Access denied: Admin privileges required.', 'error');
      setTimeout(() => {
        window.location.href = 'dashboard.html';
      }, 1500);
      return;
    }

    // Populate UI elements with user data
    populateUserUI(currentUser);
  }

  // Bind Login Form
  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', handleLogin);
  }

  // Bind Signup Form
  const signupForm = document.getElementById('signupForm');
  if (signupForm) {
    signupForm.addEventListener('submit', handleSignup);
  }

  // Bind Forgot Password Form & Modal
  const forgotForm = document.getElementById('forgotForm');
  if (forgotForm) {
    forgotForm.addEventListener('submit', handleForgotPassword);
  }

  const forgotLink = document.getElementById('forgotPasswordLink');
  const forgotModal = document.getElementById('forgotModalOverlay');
  if (forgotLink && forgotModal) {
    forgotLink.addEventListener('click', () => forgotModal.classList.add('active'));
    document.querySelectorAll('.close-forgot-modal').forEach(btn => {
      btn.addEventListener('click', () => forgotModal.classList.remove('active'));
    });
    forgotModal.addEventListener('click', (e) => {
      if (e.target === forgotModal) forgotModal.classList.remove('active');
    });
  }

  // Bind Logout Buttons
  const logoutBtns = document.querySelectorAll('.logout-btn');
  logoutBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      handleLogout();
    });
  });
});

function populateUserUI(user) {
  if (!user) return;

  // Sidebar User Details
  const nameEl = document.querySelector('.user-name');
  if (nameEl) nameEl.textContent = user.name || 'Student';

  const roleEl = document.querySelector('.user-role');
  if (roleEl) roleEl.textContent = user.branch || (user.role === 'admin' ? 'Administrator' : 'Student');

  const avatarEl = document.querySelector('.user-avatar');
  if (avatarEl) {
    const initials = (user.name || 'U').split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();
    avatarEl.textContent = initials;
  }

  // Topbar Streak & Points
  const streakCountEl = document.getElementById('topbarStreakCount');
  if (streakCountEl) {
    streakCountEl.textContent = `${user.current_streak || 1} Days`;
  }

  const pointsCountEl = document.getElementById('topbarPointsCount');
  if (pointsCountEl) {
    pointsCountEl.textContent = `${user.points || 50} Pts`;
  }

  // Show Admin navigation link in sidebar if admin
  const adminNav = document.getElementById('adminNavLink');
  if (adminNav) {
    if (user.role === 'admin') {
      adminNav.style.display = 'flex';
    } else {
      adminNav.style.display = 'none';
    }
  }
}

async function handleLogin(e) {
  e.preventDefault();
  const form = e.target;
  const submitBtn = form.querySelector('button[type="submit"]');
  const email = form.email.value.trim();
  const password = form.password.value;

  if (!email || !password) {
    showToast('Please enter both email and password.', 'warning');
    return;
  }

  try {
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="spinner" style="width:18px;height:18px;"></span> Signing in...';

    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });

    if (data.success && data.token) {
      setToken(data.token);
      setStoredUser(data.user);
      showToast('Welcome back to MediCaps HireReady!', 'success');

      setTimeout(() => {
        window.location.href = data.user.role === 'admin' ? 'admin.html' : 'dashboard.html';
      }, 800);
    }
  } catch (err) {
    showToast(err.message || 'Login failed. Please check your credentials.', 'error');
  } finally {
    submitBtn.disabled = false;
    submitBtn.innerHTML = 'Sign In to Portal <i class="fa-solid fa-arrow-right"></i>';
  }
}

async function handleSignup(e) {
  e.preventDefault();
  const form = e.target;
  const submitBtn = form.querySelector('button[type="submit"]');

  const payload = {
    name: form.name.value.trim(),
    email: form.email.value.trim(),
    mobile: form.mobile.value.trim(),
    enrollment_no: form.enrollment_no.value.trim(),
    branch: form.branch.value,
    year: parseInt(form.year.value, 10),
    semester: parseInt(form.semester.value, 10),
    section: form.section.value.trim(),
    password: form.password.value,
    confirmPassword: form.confirmPassword.value
  };

  if (payload.password !== payload.confirmPassword) {
    showToast('Passwords do not match.', 'warning');
    return;
  }

  try {
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="spinner" style="width:18px;height:18px;"></span> Creating Account...';

    const data = await apiRequest('/auth/signup', {
      method: 'POST',
      body: JSON.stringify(payload)
    });

    if (data.success && data.token) {
      setToken(data.token);
      setStoredUser(data.user);
      showToast('Registration complete! Welcome to HireReady.', 'success');

      setTimeout(() => {
        window.location.href = 'dashboard.html';
      }, 1000);
    }
  } catch (err) {
    showToast(err.message || 'Signup failed. Please check form details.', 'error');
  } finally {
    submitBtn.disabled = false;
    submitBtn.innerHTML = 'Complete Registration <i class="fa-solid fa-arrow-right"></i>';
  }
}

async function handleForgotPassword(e) {
  e.preventDefault();
  const form = e.target;
  const email = form.email.value.trim();

  if (!email) {
    showToast('Please enter your registered email.', 'warning');
    return;
  }

  try {
    const data = await apiRequest('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email })
    });

    showToast(data.message || 'Reset instructions sent to your email.', 'success');
    if (data.resetToken) {
      // Prompt user to enter new password immediately for quick college viva demo
      const newPass = prompt('Enter your new password (minimum 6 characters):');
      if (newPass && newPass.length >= 6) {
        await apiRequest('/auth/reset-password', {
          method: 'POST',
          body: JSON.stringify({
            token: data.resetToken,
            newPassword: newPass,
            confirmPassword: newPass
          })
        });
        showToast('Password updated! You can now sign in with your new password.', 'success');
      }
    }
  } catch (err) {
    showToast(err.message || 'Could not process request.', 'error');
  }
}

function handleLogout() {
  clearAuth();
  showToast('You have been logged out.', 'info');
  setTimeout(() => {
    window.location.href = 'login.html';
  }, 500);
}
