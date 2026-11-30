// ===========================
// FORM VALIDATION — LIVE UI
// ===========================

const Validator = (() => {

  // Set field to valid state
  function setValid(input, message = '') {
    input.classList.remove('invalid');
    input.classList.add('valid');
    removeMessage(input);
    if (message) showMessage(input, message, 'success');
  }

  // Set field to invalid state
  function setInvalid(input, message) {
    input.classList.remove('valid');
    input.classList.add('invalid');
    removeMessage(input);
    if (message) showMessage(input, message, 'error');
  }

  // Clear a field
  function clearField(input) {
    input.classList.remove('valid', 'invalid');
    removeMessage(input);
  }

  // Show message below input
  function showMessage(input, text, type) {
    const parent = input.closest('.form-group') || input.parentElement;
    let el = parent.querySelector('.field-error, .field-success');
    if (el) el.remove();
    const msg = document.createElement('div');
    msg.className = type === 'error' ? 'field-error' : 'field-success';
    msg.textContent = text;
    parent.appendChild(msg);
  }

  function removeMessage(input) {
    const parent = input.closest('.form-group') || input.parentElement;
    const msg = parent?.querySelector('.field-error, .field-success');
    if (msg) msg.remove();
  }

  // ===== VALIDATORS =====
  function validateEmailField(input) {
    const val = input.value.trim();
    if (!val) { setInvalid(input, 'Email is required'); return false; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) { setInvalid(input, 'Enter a valid email address'); return false; }
    setValid(input, 'Looks good!');
    return true;
  }

  function validatePhoneField(input) {
    const val = input.value.trim().replace(/\s/g, '');
    if (!val) { setInvalid(input, 'Phone number is required'); return false; }
    if (!/^(\+233|0)[235789]\d{8}$/.test(val)) { setInvalid(input, 'Enter a valid Ghana phone number'); return false; }
    setValid(input, 'Valid number');
    return true;
  }

  function validatePasswordField(input, minLength = 8) {
    const val = input.value;
    if (!val) { setInvalid(input, 'Password is required'); return false; }
    if (val.length < minLength) { setInvalid(input, `Password must be at least ${minLength} characters`); return false; }
    setValid(input);
    updatePasswordStrength(input);
    return true;
  }

  function validateConfirmPassword(input, originalInput) {
    const val = input.value;
    const original = originalInput.value;
    if (!val) { setInvalid(input, 'Please confirm your password'); return false; }
    if (val !== original) { setInvalid(input, 'Passwords do not match'); return false; }
    setValid(input, 'Passwords match');
    return true;
  }

  function validateRequired(input, label = 'This field') {
    const val = input.value.trim();
    if (!val) { setInvalid(input, `${label} is required`); return false; }
    setValid(input);
    return true;
  }

  function validateMinLength(input, min, label = 'This field') {
    const val = input.value.trim();
    if (val.length < min) { setInvalid(input, `${label} must be at least ${min} characters`); return false; }
    setValid(input);
    return true;
  }

  // ===== PASSWORD STRENGTH =====
  function updatePasswordStrength(input) {
    const val = input.value;
    const parent = input.closest('.form-group') || input.parentElement;
    let strengthEl = parent.querySelector('.password-strength');
    if (!strengthEl) {
      strengthEl = document.createElement('div');
      strengthEl.className = 'password-strength';
      strengthEl.innerHTML = `
        <div class="password-strength__bars">
          <div class="password-strength__bar" id="ps-bar-1"></div>
          <div class="password-strength__bar" id="ps-bar-2"></div>
          <div class="password-strength__bar" id="ps-bar-3"></div>
          <div class="password-strength__bar" id="ps-bar-4"></div>
        </div>
        <span class="password-strength__label" id="ps-label"></span>
      `;
      parent.appendChild(strengthEl);
    }

    const score = getPasswordScore(val);
    const levels = ['', 'weak', 'fair', 'good', 'strong'];
    const labels = ['', 'Weak', 'Fair', 'Good', 'Strong'];
    const bars = strengthEl.querySelectorAll('.password-strength__bar');
    const label = strengthEl.querySelector('.password-strength__label');

    bars.forEach((bar, i) => {
      bar.className = 'password-strength__bar' + (i < score ? ' ' + levels[score] : '');
    });
    if (label) {
      label.textContent = labels[score];
      label.className = 'password-strength__label ' + (levels[score] || '');
    }
  }

  function getPasswordScore(password) {
    let score = 0;
    if (password.length >= 8)  score++;
    if (password.length >= 12) score++;
    if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
    if (/\d/.test(password))   score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    return Math.min(score, 4);
  }

  // ===== LIVE VALIDATION SETUP =====
  function attachLiveValidation(formId) {
    const form = document.getElementById(formId);
    if (!form) return;

    form.querySelectorAll('.input').forEach(input => {
      const type = input.type;
      const name = input.name || input.id || '';

      input.addEventListener('blur', () => {
        if (type === 'email' || name.includes('email')) validateEmailField(input);
        else if (type === 'tel' || name.includes('phone')) validatePhoneField(input);
        else if (type === 'password' && name.includes('confirm')) {
          const orig = form.querySelector('[type="password"]:not([name*="confirm"])');
          if (orig) validateConfirmPassword(input, orig);
        }
        else if (type === 'password') validatePasswordField(input);
        else if (input.required || input.dataset.required) validateRequired(input, input.placeholder || 'This field');
      });

      if (type === 'password' && !name.includes('confirm')) {
        input.addEventListener('input', () => updatePasswordStrength(input));
      }
    });
  }

  return {
    setValid, setInvalid, clearField,
    validateEmailField, validatePhoneField, validatePasswordField,
    validateConfirmPassword, validateRequired, validateMinLength,
    updatePasswordStrength, attachLiveValidation,
  };
})();

// ===== SKELETON HELPERS =====
const Skeleton = (() => {

  function productGrid(count = 4) {
    return `
      <div class="products-grid">
        ${Array(count).fill(0).map(() => `
          <div class="skeleton-product-card">
            <div class="skeleton-product-card__image skeleton-base"></div>
            <div class="skeleton-product-card__body">
              <div class="skeleton-product-card__name skeleton-base"></div>
              <div class="skeleton-product-card__price skeleton-base"></div>
              <div class="skeleton-product-card__rating skeleton-base"></div>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  function productDetail() {
    return `
      <div class="skeleton-product-detail__image skeleton-base"></div>
      <div class="skeleton-product-detail__body">
        <div class="skeleton-product-detail__title skeleton-base"></div>
        <div class="skeleton-product-detail__rating skeleton-base"></div>
        <div class="skeleton-product-detail__price skeleton-base"></div>
        <div class="skeleton-product-detail__desc-1 skeleton-base"></div>
        <div class="skeleton-product-detail__desc-2 skeleton-base"></div>
        <div class="skeleton-product-detail__desc-3 skeleton-base"></div>
      </div>
    `;
  }

  function listItems(count = 4) {
    return Array(count).fill(0).map(() => `
      <div class="skeleton-list-item">
        <div class="skeleton-list-item__avatar skeleton-base"></div>
        <div class="skeleton-list-item__body">
          <div class="skeleton-list-item__title skeleton-base"></div>
          <div class="skeleton-list-item__subtitle skeleton-base"></div>
          <div class="skeleton-list-item__price skeleton-base"></div>
        </div>
      </div>
    `).join('');
  }

  function homePage() {
    return `
      <div style="padding:16px;">
        <div class="skeleton-base" style="height:20px; width:200px; margin-bottom:8px;"></div>
        <div class="skeleton-base" style="height:28px; width:260px; margin-bottom:16px;"></div>
      </div>
      <div class="skeleton-hero skeleton-base"></div>
      <div style="display:flex; gap:16px; padding:16px; overflow:hidden;">
        ${Array(5).fill(0).map(() => `
          <div style="display:flex;flex-direction:column;align-items:center;gap:8px;flex-shrink:0;">
            <div class="skeleton-category-icon skeleton-base"></div>
            <div class="skeleton-base" style="height:12px;width:50px;"></div>
          </div>
        `).join('')}
      </div>
      ${productGrid(4)}
    `;
  }

  // Show skeleton for N ms then render real content
  function showThen(containerId, skeletonHtml, renderFn, delay = 600) {
    const el = document.getElementById(containerId);
    if (el) el.innerHTML = skeletonHtml;
    setTimeout(renderFn, delay);
  }

  return { productGrid, productDetail, listItems, homePage, showThen };
})();

// ===== ANIMATED ROUTER EXTENSION =====
const PageHistory = (() => {
  const stack = [];
  const mainPages = ['home', 'shop', 'wishlist', 'cart', 'profile'];

  function isMainPage(page) { return mainPages.includes(page); }

  function getDirection(from, to) {
    const fromIdx = mainPages.indexOf(from);
    const toIdx = mainPages.indexOf(to);
    if (fromIdx === -1 || toIdx === -1) return 'right'; // detail pages go right
    return toIdx > fromIdx ? 'right' : 'left';
  }

  function push(page) { stack.push(page); }
  function pop() { return stack.pop(); }
  function peek() { return stack[stack.length - 1]; }

  return { push, pop, peek, isMainPage, getDirection };
})();

// Patch Router.navigate to add slide animation
const _originalNavigate = Router.navigate.bind(Router);
Router.navigate = function(pageId, data = {}) {
  const prevPage = Store.getCurrentPage();

  // Show skeleton for heavier pages
  const skeletonPages = { home: Skeleton.homePage(), shop: Skeleton.productGrid(6) };
  if (skeletonPages[pageId]) {
    Skeleton.showThen(`page-${pageId}`, skeletonPages[pageId], () => {
      _originalNavigate(pageId, data);
      applyPageAnimation(prevPage, pageId);
    }, 300);
    // Hide all pages, show loading target
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    const target = document.getElementById(`page-${pageId}`);
    if (target) target.classList.add('active');
    return;
  }

  _originalNavigate(pageId, data);
  applyPageAnimation(prevPage, pageId);
};

function applyPageAnimation(from, to) {
  const page = document.getElementById(`page-${to}`);
  if (!page) return;

  const direction = PageHistory.getDirection(from, to);
  const cls = direction === 'right' ? 'slide-in-right' : 'slide-in-left';

  page.classList.remove('slide-in-right', 'slide-in-left', 'fade-in');
  void page.offsetWidth; // force reflow
  page.classList.add(cls);

  setTimeout(() => page.classList.remove(cls), 300);
  PageHistory.push(to);
}
