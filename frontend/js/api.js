/**
 * MediCaps HireReady - API Helper & Toast Notifications
 */

const API_BASE = '/api';

// Retrieve token
function getToken() {
  return localStorage.getItem('medicaps_token') || null;
}

// Set token
function setToken(token) {
  if (token) {
    localStorage.setItem('medicaps_token', token);
  } else {
    localStorage.removeItem('medicaps_token');
  }
}

// Get saved user
function getStoredUser() {
  const u = localStorage.getItem('medicaps_user');
  try {
    return u ? JSON.parse(u) : null;
  } catch (e) {
    return null;
  }
}

// Set saved user
function setStoredUser(user) {
  if (user) {
    localStorage.setItem('medicaps_user', JSON.stringify(user));
  } else {
    localStorage.removeItem('medicaps_user');
  }
}

// Remove auth data on logout
function clearAuth() {
  localStorage.removeItem('medicaps_token');
  localStorage.removeItem('medicaps_user');
}

// Fetch wrapper with auth header and error handling
async function apiRequest(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  const token = getToken();

  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const response = await fetch(url, {
      ...options,
      headers
    });

    const data = await response.json().catch(() => ({
      success: false,
      message: 'Failed to parse server response'
    }));

    if (!response.ok) {
      if (response.status === 401 && !endpoint.includes('/auth/login') && !endpoint.includes('/auth/signup')) {
        // Token expired
        clearAuth();
        if (!window.location.pathname.endsWith('login.html') && !window.location.pathname.endsWith('index.html')) {
          showToast('Session expired. Please log in again.', 'warning');
          setTimeout(() => {
            window.location.href = 'login.html';
          }, 1200);
        }
      }
      throw new Error(data.message || `Request failed with status ${response.status}`);
    }

    return data;
  } catch (error) {
    throw error;
  }
}

// Toast Notifications
function showToast(message, type = 'info', duration = 3500) {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;

  let icon = 'fa-info-circle';
  if (type === 'success') icon = 'fa-circle-check';
  else if (type === 'error') icon = 'fa-circle-exclamation';
  else if (type === 'warning') icon = 'fa-triangle-exclamation';

  toast.innerHTML = `
    <i class="fa-solid ${icon}"></i>
    <span style="flex:1; font-size:0.88rem;">${message}</span>
    <button class="toast-close-btn" style="background:none; border:none; cursor:pointer; color:inherit; opacity:0.6;">
      <i class="fa-solid fa-xmark"></i>
    </button>
  `;

  const closeBtn = toast.querySelector('.toast-close-btn');
  if (closeBtn) {
    closeBtn.addEventListener('click', () => toast.remove());
  }

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(100%)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, duration);
}
