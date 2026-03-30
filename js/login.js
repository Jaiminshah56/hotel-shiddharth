/* ============================================================
   Login / Signup JavaScript
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  initTabs();
  initPasswordToggles();
  initPasswordStrength();
  initForms();
  initSocialBtns();
});

// ---- Tab Switcher ----
function initTabs() {
  const loginTab = document.getElementById('loginTab');
  const signupTab = document.getElementById('signupTab');
  const loginForm = document.getElementById('loginForm');
  const signupForm = document.getElementById('signupForm');
  const headerTitle = document.getElementById('formTitle');
  const headerSub = document.getElementById('formSubtitle');

  function switchTab(tab) {
    const isLogin = tab === 'login';
    loginTab.classList.toggle('active', isLogin);
    signupTab.classList.toggle('active', !isLogin);
    loginForm.classList.toggle('hidden-form', !isLogin);
    signupForm.classList.toggle('hidden-form', isLogin);

    if (headerTitle) headerTitle.textContent = isLogin ? 'Welcome Back' : 'Create Account';
    if (headerSub) {
      headerSub.innerHTML = isLogin
        ? `New here? <a href="#" id="switchToSignup">Create an account</a>`
        : `Already have an account? <a href="#" id="switchToLogin">Sign in</a>`;

      // Re-attach dynamic link events
      document.getElementById('switchToSignup')?.addEventListener('click', e => { e.preventDefault(); switchTab('signup'); });
      document.getElementById('switchToLogin')?.addEventListener('click', e => { e.preventDefault(); switchTab('login'); });
    }
  }

  loginTab?.addEventListener('click', () => switchTab('login'));
  signupTab?.addEventListener('click', () => switchTab('signup'));

  // Check URL hash
  if (window.location.hash === '#signup') switchTab('signup');
  else switchTab('login');

  // External links
  document.getElementById('switchToSignup')?.addEventListener('click', e => { e.preventDefault(); switchTab('signup'); });
  document.getElementById('switchToLogin')?.addEventListener('click', e => { e.preventDefault(); switchTab('login'); });
}

// ---- Password Toggle ----
function initPasswordToggles() {
  document.querySelectorAll('.toggle-password').forEach(btn => {
    btn.addEventListener('click', () => {
      const input = btn.previousElementSibling;
      if (!input) return;
      const isPassword = input.type === 'password';
      input.type = isPassword ? 'text' : 'password';
      btn.innerHTML = isPassword ? '<i class="fas fa-eye-slash"></i>' : '<i class="fas fa-eye"></i>';
    });
  });
}

// ---- Password Strength ----
function initPasswordStrength() {
  const passInput = document.getElementById('signupPassword');
  const strengthBar = document.getElementById('strengthBar');
  const strengthText = document.getElementById('strengthText');
  if (!passInput || !strengthBar) return;

  passInput.addEventListener('input', () => {
    const val = passInput.value;
    const score = getStrengthScore(val);
    const segments = strengthBar.querySelectorAll('.strength-segment');
    const labels = ['', 'Weak', 'Fair', 'Good', 'Strong'];
    const classes = ['', 'weak', 'medium', 'medium', 'strong'];

    segments.forEach((seg, i) => {
      seg.className = 'strength-segment';
      if (i < score) seg.classList.add(classes[score]);
    });

    if (strengthText) {
      strengthText.textContent = val.length > 0 ? `Password strength: ${labels[score]}` : '';
      strengthText.style.color = ['', 'var(--danger)', '#e67e22', 'var(--accent)', 'var(--success)'][score];
    }
  });
}

function getStrengthScore(password) {
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  return Math.min(score, 4);
}

// ---- Form Handlers ----
function initForms() {
  // Login form
  document.getElementById('loginForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('loginEmail')?.value;
    const password = document.getElementById('loginPassword')?.value;

    if (!email || !password) {
      showToast('Please enter your email and password.', 'error');
      return;
    }

    const btn = e.target.querySelector('[type="submit"]');
    setButtonLoading(btn, true);

    // Simulate auth
    setTimeout(() => {
      setButtonLoading(btn, false);

      // Check demo credentials
      if (email === 'demo@hotelshiddharth.com' && password === 'demo@123') {
        localStorage.setItem('hs_user', JSON.stringify({ email, name: 'Demo Guest', isAdmin: false }));
        showToast('Login successful! Welcome back 🎉', 'success');
        setTimeout(() => window.location.href = 'index.html', 1200);
      } else {
        showToast('Invalid credentials. Try demo@hotelshiddharth.com / demo@123', 'error');
      }
    }, 1200);
  });

  // Signup form
  document.getElementById('signupForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('signupName')?.value?.trim();
    const email = document.getElementById('signupEmail')?.value?.trim();
    const password = document.getElementById('signupPassword')?.value;
    const confirmPass = document.getElementById('confirmPassword')?.value;

    if (!name || !email || !password || !confirmPass) {
      showToast('Please fill in all required fields.', 'error');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showToast('Please enter a valid email address.', 'error');
      return;
    }

    if (password !== confirmPass) {
      showToast('Passwords do not match.', 'error');
      document.getElementById('confirmPassword').style.borderColor = 'var(--danger)';
      return;
    }

    if (getStrengthScore(password) < 2) {
      showToast('Please choose a stronger password.', 'error');
      return;
    }

    const btn = e.target.querySelector('[type="submit"]');
    setButtonLoading(btn, true);

    setTimeout(() => {
      setButtonLoading(btn, false);
      localStorage.setItem('hs_user', JSON.stringify({ email, name, isAdmin: false }));
      showToast(`Account created! Welcome to Hotel Shiddharth, ${name.split(' ')[0]}! 🎉`, 'success', 5000);
      setTimeout(() => window.location.href = 'index.html', 1500);
    }, 1500);
  });
}

function setButtonLoading(btn, loading) {
  if (!btn) return;
  if (loading) {
    btn.dataset.originalText = btn.innerHTML;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Please wait...';
    btn.disabled = true;
    btn.style.opacity = '0.8';
  } else {
    btn.innerHTML = btn.dataset.originalText || 'Submit';
    btn.disabled = false;
    btn.style.opacity = '1';
  }
}

// ---- Social Buttons ----
function initSocialBtns() {
  document.querySelectorAll('.social-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      showToast('Social login coming soon! Please use email to sign in.', 'default');
    });
  });
}

// ---- Forgot Password ----
document.querySelector('.forgot-password')?.addEventListener('click', () => {
  const email = document.getElementById('loginEmail')?.value?.trim();
  if (!email) {
    showToast('Please enter your email address first.', 'error');
    return;
  }
  showToast(`Password reset link sent to ${email}. Check your inbox!`, 'success');
});
