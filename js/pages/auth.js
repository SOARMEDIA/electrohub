// ===========================
// AUTH PAGES (Login / Register)
// ===========================

let authMode = 'login';

function renderAuthPage(data = {}) {
  if (data.mode) authMode = data.mode;
  if (Store.isLoggedIn()) {
    Router.navigate('profile');
    return;
  }

  document.getElementById('page-auth').innerHTML = `
    <div style="width:100%;">
      <!-- HEADER -->
      <div style="padding:24px 16px 0; display:flex; align-items:center; justify-content:space-between;">
        <button class="back-btn" onclick="Router.navigate('home')">←</button>
        <button class="btn btn-ghost btn-sm" onclick="Router.navigate('tracking')">Track Guest Order</button>
      </div>

      <!-- LOGO -->
      <div style="text-align:center; padding:24px 16px 28px;">
        <div style="
          width:72px; height:72px; background:var(--primary);
          border-radius:var(--radius-lg); display:flex; align-items:center;
          justify-content:center; margin:0 auto 16px;
          box-shadow: var(--shadow-primary);
        "><svg width="36" height="36" viewBox="0 0 24 24" fill="white" stroke="none"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg></div>
        <div style="font-size:28px; font-weight:800; color:var(--dark);">
          Electro<span style="color:var(--primary);">Hub</span>
        </div>
        <div style="font-size:14px; color:var(--grey-2); margin-top:4px;">
          ${authMode === 'login' ? 'Welcome back! Sign in to continue' : 'Create your ElectroHub account'}
        </div>
      </div>

      <!-- TABS -->
      <div style="display:flex; border-bottom:2px solid var(--grey-5); margin:0 16px;">
        <button style="
          flex:1; padding:12px; font-size:15px; font-weight:700;
          color:${authMode === 'login' ? 'var(--primary)' : 'var(--grey-3)'};
          border-bottom:${authMode === 'login' ? '2px solid var(--primary)' : 'none'};
          margin-bottom:-2px;" onclick="switchAuthMode('login')">Sign In</button>
        <button style="
          flex:1; padding:12px; font-size:15px; font-weight:700;
          color:${authMode === 'register' ? 'var(--primary)' : 'var(--grey-3)'};
          border-bottom:${authMode === 'register' ? '2px solid var(--primary)' : 'none'};
          margin-bottom:-2px;" onclick="switchAuthMode('register')">Create Account</button>
      </div>

      <!-- FORM -->
      <div style="padding:24px 16px;">
        ${authMode === 'login' ? renderLoginForm() : renderRegisterForm()}
      </div>
    </div>
  `;
}

function renderLoginForm() {
  return `
    <div class="form-group">
      <label class="input-label">Email Address</label>
      <div class="input-group">
        <span class="input-icon"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg></span>
        <input class="input has-icon-left" id="login-email" type="email" placeholder="you@email.com">
      </div>
    </div>

    <div class="form-group">
      <label class="input-label">Password</label>
      <div class="input-group">
        <span class="input-icon"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg></span>
        <input class="input has-icon-left has-icon-right" id="login-password" type="password" placeholder="Enter password">
        <span class="input-icon-right" onclick="togglePassword('login-password')"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg></span>
      </div>
    </div>

    <button class="btn btn-primary btn-full btn-lg" onclick="handleLogin()">Sign In</button>

    <p style="text-align:center; font-size:14px; color:var(--grey-2); margin-top:20px;">
      Don't have an account?
      <span style="color:var(--primary); font-weight:700; cursor:pointer;" onclick="switchAuthMode('register')">Create one</span>
    </p>

    <!-- QUICK DEMO LOGINS -->
    <div style="margin-top:24px; padding:16px; background:var(--primary-bg); border-radius:var(--radius-md); border:1px dashed var(--primary);">
      <div style="font-size:13px; font-weight:700; color:var(--primary); margin-bottom:6px;">Quick Demo Accounts</div>
      <div style="font-size:12px; color:var(--grey-1); margin-bottom:12px;">Sign in instantly as a customer or store administrator</div>
      <div style="display:flex; gap:8px;">
        <button class="btn btn-outline btn-sm" style="flex:1;" onclick="quickDemoLogin('customer')">Customer Demo</button>
        <button class="btn btn-dark btn-sm" style="flex:1;" onclick="quickDemoLogin('admin')">Store Admin</button>
      </div>
    </div>
  `;
}

function renderRegisterForm() {
  return `
    <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
      <div class="form-group">
        <label class="input-label">First Name</label>
        <input class="input" id="reg-fname" type="text" placeholder="Kwame">
      </div>
      <div class="form-group">
        <label class="input-label">Last Name</label>
        <input class="input" id="reg-lname" type="text" placeholder="Mensah">
      </div>
    </div>

    <div class="form-group">
      <label class="input-label">Email Address</label>
      <div class="input-group">
        <span class="input-icon"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg></span>
        <input class="input has-icon-left" id="reg-email" type="email" placeholder="you@email.com">
      </div>
    </div>

    <div class="form-group">
      <label class="input-label">Phone Number</label>
      <div class="input-group">
        <span class="input-icon"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="2" width="14" height="20" rx="2" ry="2"/><line x1="12" y1="18" x2="12.01" y2="18" stroke-width="2.5"/></svg></span>
        <input class="input has-icon-left" id="reg-phone" type="tel" placeholder="+233 24 000 0000">
      </div>
    </div>

    <div class="form-group">
      <label class="input-label">Password</label>
      <div class="input-group">
        <span class="input-icon"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg></span>
        <input class="input has-icon-left has-icon-right" id="reg-password" type="password" placeholder="Create password (min 6 chars)">
        <span class="input-icon-right" onclick="togglePassword('reg-password')"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg></span>
      </div>
    </div>

    <div class="form-group">
      <label class="input-label">Confirm Password</label>
      <div class="input-group">
        <span class="input-icon"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg></span>
        <input class="input has-icon-left" id="reg-confirm" type="password" placeholder="Repeat password">
      </div>
    </div>

    <div style="display:flex; align-items:flex-start; gap:10px; margin-bottom:24px;">
      <input type="checkbox" id="reg-agree" style="margin-top:2px; accent-color:var(--primary);">
      <label for="reg-agree" style="font-size:13px; color:var(--grey-1); line-height:1.5; cursor:pointer;">
        I agree to ElectroHub's
        <span style="color:var(--primary); font-weight:600; cursor:pointer;" onclick="event.preventDefault(); openLegalModal('terms')">Terms of Service</span> and
        <span style="color:var(--primary); font-weight:600; cursor:pointer;" onclick="event.preventDefault(); openLegalModal('privacy')">Privacy Policy</span>
      </label>
    </div>

    <button class="btn btn-primary btn-full btn-lg" onclick="handleRegister()">Create Account</button>

    <p style="text-align:center; font-size:14px; color:var(--grey-2); margin-top:24px;">
      Already have an account?
      <span style="color:var(--primary); font-weight:700; cursor:pointer;" onclick="switchAuthMode('login')">Sign in</span>
    </p>
  `;
}

function switchAuthMode(mode) {
  authMode = mode;
  renderAuthPage({ mode });
}

async function handleLogin() {
  const email = document.getElementById('login-email')?.value?.trim();
  const password = document.getElementById('login-password')?.value;

  if (!email || !validateEmail(email)) {
    Toast.show('Please enter a valid email', 'error');
    return;
  }
  if (!password || password.length < 6) {
    Toast.show('Password must be at least 6 characters', 'error');
    return;
  }

  try {
    const { user } = await Api.login({ email, password });
    Store.login(user);
    await Store.syncFromServer();
    Toast.show(`Welcome back, ${user.firstName}!`, 'success');
    Router.navigate(user.role === 'admin' ? 'admin' : 'profile');
  } catch (err) {
    Toast.show(err.message, 'error');
  }
}

async function handleRegister() {
  const firstName = document.getElementById('reg-fname')?.value?.trim();
  const lastName = document.getElementById('reg-lname')?.value?.trim();
  const email = document.getElementById('reg-email')?.value?.trim();
  const phone = document.getElementById('reg-phone')?.value?.trim();
  const password = document.getElementById('reg-password')?.value;
  const confirm = document.getElementById('reg-confirm')?.value;
  const agreed = document.getElementById('reg-agree')?.checked;

  if (!firstName || !lastName) { Toast.show('Please enter your name', 'error'); return; }
  if (!email || !validateEmail(email)) { Toast.show('Invalid email address', 'error'); return; }
  if (!password || password.length < 6) { Toast.show('Password must be at least 6 characters', 'error'); return; }
  if (password !== confirm) { Toast.show('Passwords do not match', 'error'); return; }
  if (!agreed) { Toast.show('Please accept the terms to continue', 'error'); return; }

  try {
    const { user } = await Api.register({ firstName, lastName, email, phone, password });
    Store.login(user);
    await Store.syncFromServer();
    Toast.show('Account created successfully!', 'success');
    Router.navigate('profile');
  } catch (err) {
    Toast.show(err.message, 'error');
  }
}

async function quickDemoLogin(type = 'customer') {
  const creds =
    type === 'admin'
      ? { email: 'admin@electrohub.com.gh', password: 'Admin1234!' }
      : { email: 'demo@electrohub.com.gh', password: 'Demo1234!' };
  try {
    const { user } = await Api.login(creds);
    Store.login(user);
    await Store.syncFromServer();
    Toast.show(`Signed in as ${user.firstName} (${user.role})`, 'success');
    Router.navigate(user.role === 'admin' ? 'admin' : 'profile');
  } catch (err) {
    Toast.show(err.message, 'error');
  }
}

function togglePassword(fieldId) {
  const field = document.getElementById(fieldId);
  if (!field) return;
  field.type = field.type === 'password' ? 'text' : 'password';
}

Router.register('auth', renderAuthPage);
