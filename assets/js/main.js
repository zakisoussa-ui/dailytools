function toggleDarkMode() {
  document.body.classList.toggle('dark-mode');
  const toggleBtn = document.querySelector('.dark-mode-toggle');
  if (document.body.classList.contains('dark-mode')) {
    toggleBtn.innerHTML = '☀️';
  } else {
    toggleBtn.innerHTML = '🌙';
  }
  localStorage.setItem('darkMode', document.body.classList.contains('dark-mode'));
  // Save user preference if logged in
  const currentUser = getCurrentUser();
  if (currentUser) {
    updateUserPreference(currentUser.username, 'darkMode', document.body.classList.contains('dark-mode'));
  }
}

// Load dark mode preference on page load
document.addEventListener('DOMContentLoaded', function() {
  if (localStorage.getItem('darkMode') === 'true') {
    document.body.classList.add('dark-mode');
    document.querySelector('.dark-mode-toggle').innerHTML = '☀️';
  }
});

// Lazy loading for tool sections
const lazyLoadSections = () => {
  const sections = document.querySelectorAll('.section');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('loaded');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  sections.forEach(section => observer.observe(section));
};

// Load includes script
const includesScript = document.createElement('script');
includesScript.src = 'assets/js/includes.js';
document.head.appendChild(includesScript);

// Initialize lazy loading
document.addEventListener('DOMContentLoaded', lazyLoadSections);

// User Menu Functions
function toggleUserMenu() {
  const dropdown = document.getElementById('user-dropdown');
  dropdown.classList.toggle('hidden');
  const currentUser = getCurrentUser();
  if (currentUser) {
    showUserProfile(currentUser);
  } else {
    showLoginForm();
  }
}

function showLoginForm() {
  document.getElementById('login-form').classList.remove('hidden');
  document.getElementById('register-form').classList.add('hidden');
  document.getElementById('user-profile').classList.add('hidden');
}

function showRegisterForm() {
  document.getElementById('login-form').classList.add('hidden');
  document.getElementById('register-form').classList.remove('hidden');
  document.getElementById('user-profile').classList.add('hidden');
}

function showUserProfile(user) {
  document.getElementById('login-form').classList.add('hidden');
  document.getElementById('register-form').classList.add('hidden');
  document.getElementById('user-profile').classList.remove('hidden');
  document.getElementById('user-greeting').textContent = `مرحباً ${user.username}!`;
}

function handleLogin() {
  const username = document.getElementById('login-username').value;
  const password = document.getElementById('login-password').value;

  if (loginUser(username, password)) {
    const user = getCurrentUser();
    showUserProfile(user);
    // Apply user preferences
    if (user.preferences.darkMode) {
      document.body.classList.add('dark-mode');
      document.querySelector('.dark-mode-toggle').innerHTML = '☀️';
    }
    alert('تم تسجيل الدخول بنجاح!');
  } else {
    alert('اسم المستخدم أو كلمة المرور غير صحيحة');
  }
}

function handleRegister() {
  const username = document.getElementById('register-username').value;
  const email = document.getElementById('register-email').value;
  const password = document.getElementById('register-password').value;

  if (registerUser(username, email, password)) {
    alert('تم إنشاء الحساب بنجاح! يمكنك الآن تسجيل الدخول.');
    showLoginForm();
  } else {
    alert('اسم المستخدم موجود بالفعل أو البيانات غير صحيحة');
  }
}

function handleLogout() {
  logoutUser();
  document.getElementById('user-dropdown').classList.add('hidden');
  document.getElementById('user-btn').innerHTML = '👤';
  alert('تم تسجيل الخروج بنجاح!');
}

function showFavorites() {
  const user = getCurrentUser();
  if (user && user.favorites) {
    alert(`المفضلة: ${user.favorites.join(', ')}`);
  } else {
    alert('لا توجد أدوات مفضلة');
  }
}

function showHistory() {
  const user = getCurrentUser();
  if (user && user.history && user.history.length > 0) {
    const historyHtml = user.history.map(item =>
      `<div class="history-item">${item.tool} - ${new Date(item.timestamp).toLocaleString('ar')}</div>`
    ).join('');
    showModal('تاريخ الاستخدام', historyHtml);
  } else {
    alert('لا يوجد تاريخ استخدام');
  }
}

function showFavorites() {
  const user = getCurrentUser();
  if (user && user.favorites && user.favorites.length > 0) {
    const favoritesHtml = user.favorites.map(fav =>
      `<div class="favorite-item">
        <span>${fav}</span>
        <button onclick="removeFromFavorites('${fav}')">إزالة</button>
      </div>`
    ).join('');
    showModal('المفضلة', favoritesHtml);
  } else {
    alert('لا توجد أدوات مفضلة');
  }
}

function addToHistory(toolName) {
  const user = getCurrentUser();
  if (user) {
    if (!user.history) user.history = [];
    user.history.unshift({
      tool: toolName,
      timestamp: new Date().toISOString()
    });
    // Keep only last 50 items
    if (user.history.length > 50) user.history = user.history.slice(0, 50);
    saveUsers();
  }
}

function addToFavorites(toolName) {
  const user = getCurrentUser();
  if (user) {
    if (!user.favorites) user.favorites = [];
    if (!user.favorites.includes(toolName)) {
      user.favorites.push(toolName);
      saveUsers();
      alert(`تم إضافة ${toolName} إلى المفضلة!`);
    } else {
      alert('الأداة موجودة بالفعل في المفضلة');
    }
  } else {
    alert('يجب تسجيل الدخول أولاً');
  }
}

function removeFromFavorites(toolName) {
  const user = getCurrentUser();
  if (user && user.favorites) {
    user.favorites = user.favorites.filter(fav => fav !== toolName);
    saveUsers();
    showFavorites(); // Refresh the modal
  }
}

function showModal(title, content) {
  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.innerHTML = `
    <div class="modal-content">
      <div class="modal-header">
        <h3>${title}</h3>
        <button onclick="this.closest('.modal-overlay').remove()">×</button>
      </div>
      <div class="modal-body">${content}</div>
    </div>
  `;
  document.body.appendChild(modal);
}

// Keyboard Navigation
document.addEventListener('keydown', function(e) {
  // Skip link activation
  if (e.key === 'Tab' && !e.shiftKey) {
    const skipLink = document.querySelector('.skip-link');
    if (skipLink && document.activeElement === document.body) {
      skipLink.focus();
      e.preventDefault();
    }
  }

  // Escape key handling
  if (e.key === 'Escape') {
    // Close modals
    const modals = document.querySelectorAll('.modal-overlay');
    modals.forEach(modal => modal.remove());

    // Close user dropdown
    const dropdown = document.getElementById('user-dropdown');
    if (dropdown && !dropdown.classList.contains('hidden')) {
      dropdown.classList.add('hidden');
    }
  }

  // Enter/Space for tool activation
  if ((e.key === 'Enter' || e.key === ' ') && document.activeElement.classList.contains('tool-box')) {
    e.preventDefault();
    const link = document.activeElement.querySelector('a');
    if (link) link.click();
  }
});

// Focus management for user dropdown
function toggleUserMenu() {
  const dropdown = document.getElementById('user-dropdown');
  const isHidden = dropdown.classList.contains('hidden');

  if (isHidden) {
    dropdown.classList.remove('hidden');
    // Focus first input in login form
    const firstInput = dropdown.querySelector('input');
    if (firstInput) firstInput.focus();
  } else {
    dropdown.classList.add('hidden');
  }

  const currentUser = getCurrentUser();
  if (currentUser) {
    showUserProfile(currentUser);
  } else {
    showLoginForm();
  }
}

// Enhanced modal with keyboard support
function showModal(title, content) {
  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-labelledby', 'modal-title');

  modal.innerHTML = `
    <div class="modal-content">
      <div class="modal-header">
        <h3 id="modal-title">${title}</h3>
        <button onclick="this.closest('.modal-overlay').remove()" aria-label="إغلاق النافذة">×</button>
      </div>
      <div class="modal-body">${content}</div>
    </div>
  `;

  // Focus trap
  modal.addEventListener('keydown', function(e) {
    if (e.key === 'Tab') {
      const focusableElements = modal.querySelectorAll('button, input, select, textarea, a[href]');
      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];

      if (e.shiftKey) {
        if (document.activeElement === firstElement) {
          lastElement.focus();
          e.preventDefault();
        }
      } else {
        if (document.activeElement === lastElement) {
          firstElement.focus();
          e.preventDefault();
        }
      }
    }
  });

  document.body.appendChild(modal);

  // Focus first focusable element
  const firstFocusable = modal.querySelector('button, input, select, textarea, a[href]');
  if (firstFocusable) firstFocusable.focus();
}

// Initialize user interface on load
document.addEventListener('DOMContentLoaded', function() {
  const currentUser = getCurrentUser();
  if (currentUser) {
    document.getElementById('user-btn').innerHTML = '👨‍💻';
    // Apply user preferences
    if (currentUser.preferences.darkMode) {
      document.body.classList.add('dark-mode');
      document.querySelector('.dark-mode-toggle').innerHTML = '☀️';
    }
  }

  // Add skip link
  const skipLink = document.createElement('a');
  skipLink.href = '#main-content';
  skipLink.className = 'skip-link';
  skipLink.textContent = 'تخطي إلى المحتوى الرئيسي';
  document.body.insertBefore(skipLink, document.body.firstChild);

  // Add main content landmark
  const mainElement = document.querySelector('main');
  if (mainElement) {
    mainElement.setAttribute('id', 'main-content');
    mainElement.setAttribute('role', 'main');
  }
});
