// ===========================
// ELECTROHUB - UTILITIES
// ===========================

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// ===== TOAST NOTIFICATIONS =====
const Toast = (() => {
  let container;

  function getContainer() {
    if (!container) {
      container = document.getElementById('toast-container');
      if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        container.className = 'toast-container';
        document.body.appendChild(container);
      }
    }
    return container;
  }

  function show(message, type = 'info', duration = 3000) {
    const c = getContainer();
    const icons = {
      success: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>',
      error: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
      info: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>',
      cart: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>',
      heart: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>',
    };
    const icon = icons[type] || icons.info;

    const toast = document.createElement('div');
    toast.className = `toast toast-${type === 'cart' || type === 'heart' ? 'info' : type}`;
    toast.innerHTML = `<span class="toast-icon">${icon}</span><span>${escapeHtml(message)}</span>`;

    c.appendChild(toast);
    setTimeout(() => toast.remove(), duration + 300);
  }

  return { show };
})();

// ===== ROUTER =====
const Router = (() => {
  const pages = {};
  const historyStack = [];
  let currentRoute = null;

  function register(pageId, renderFn) {
    pages[pageId] = renderFn;
  }

  function navigate(pageId, data = {}, options = {}) {
    if (!options.isBack && currentRoute && currentRoute.pageId !== pageId) {
      historyStack.push(currentRoute);
      if (historyStack.length > 20) historyStack.shift();
    }

    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    const page = document.getElementById(`page-${pageId}`);
    if (page) {
      page.classList.add('active');
      page.scrollTop = 0;
    }

    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    const navPage = pageId === 'profile' || pageId === 'admin' ? 'auth' : pageId;
    const navItem = document.querySelector(`.nav-item[data-page="${navPage}"]`);
    if (navItem) navItem.classList.add('active');

    document.querySelectorAll('.desktop-nav__link').forEach(l => l.classList.remove('active'));
    const dLink = document.querySelector(`.desktop-nav__link[data-dnav="${pageId}"]`);
    if (dLink) dLink.classList.add('active');

    // Avoid overlapping sticky mobile CTA bars with floating chat button
    const chatWidget = document.getElementById('chat-widget');
    if (chatWidget) {
      const hideOnMobileCta = ['product', 'cart', 'checkout', 'auth'].includes(pageId);
      chatWidget.style.display = hideOnMobileCta ? 'none' : 'block';
    }

    currentRoute = { pageId, data };
    Store.setCurrentPage(pageId);

    if (pages[pageId]) {
      pages[pageId](data);
    }

    window.scrollTo(0, 0);
  }

  function back(fallback = 'home') {
    const prev = historyStack.pop();
    if (prev) {
      navigate(prev.pageId, prev.data, { isBack: true });
    } else {
      navigate(fallback, {}, { isBack: true });
    }
  }

  function refresh() {
    if (currentRoute && pages[currentRoute.pageId]) {
      pages[currentRoute.pageId](currentRoute.data);
    }
  }

  return { register, navigate, back, refresh };
})();

// ===== RENDER HELPERS =====
function renderStars(rating, max = 5) {
  let html = '<span class="rating-stars">';
  for (let i = 1; i <= max; i++) {
    const filled = i <= Math.round(rating);
    html += `<svg class="${filled ? 'star-filled' : 'star-empty'}" width="14" height="14" viewBox="0 0 24 24" fill="${filled ? 'var(--primary)' : 'none'}" stroke="${filled ? 'none' : 'var(--grey-3)'}" stroke-width="1.5"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`;
  }
  html += '</span>';
  return html;
}

function renderProductCard(product, wide = false) {
  const inWishlist = Store.isInWishlist(product.id);
  const outOfStock = product.stock <= 0;
  return `
    <div class="product-card${wide ? ' product-card--wide' : ''}" onclick="Router.navigate('product', {id: ${product.id}})">
      ${outOfStock
        ? `<span class="product-card__badge badge badge-dark">Sold Out</span>`
        : product.badge
          ? `<span class="product-card__badge badge badge-primary">${escapeHtml(product.badge)}</span>`
          : ''}
      <button class="product-card__wishlist ${inWishlist ? 'active' : ''}"
        onclick="event.stopPropagation(); handleWishlistToggle(${product.id}, this)" aria-label="Toggle wishlist">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="${inWishlist ? 'var(--primary)' : 'none'}" stroke="${inWishlist ? 'var(--primary)' : 'currentColor'}" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
      </button>
      <div class="product-card__image">
        ${renderProductVisual(product)}
      </div>
      <div class="product-card__body">
        <div class="product-card__name">${escapeHtml(product.name)}</div>
        <div style="display:flex;align-items:baseline;flex-wrap:wrap;gap:6px;">
          <span class="product-card__price">${formatPrice(product.price)}</span>
          ${product.oldPrice ? `<span class="product-card__old-price">${formatPrice(product.oldPrice)}</span>` : ''}
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;margin-top:4px;">
          <div class="product-card__rating" style="margin-top:0;">
            <svg class="star" width="12" height="12" viewBox="0 0 24 24" fill="var(--primary)" stroke="none"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
            <span>${product.rating}</span>
            <span>(${product.reviews})</span>
          </div>
          ${!outOfStock ? `
            <button
              title="Quick add to cart"
              style="width:26px;height:26px;border-radius:50%;background:var(--primary-bg);color:var(--primary);display:flex;align-items:center;justify-content:center;font-weight:800;font-size:16px;"
              onclick="event.stopPropagation(); quickAddToCart(${product.id})">+</button>
          ` : ''}
        </div>
      </div>
    </div>
  `;
}

function quickAddToCart(productId) {
  if (Store.addToCart(productId, 1)) {
    Toast.show('Added to cart!', 'cart');
  }
}

function handleWishlistToggle(productId, btn) {
  const added = Store.toggleWishlist(productId);
  if (btn) {
    btn.classList.toggle('active', added);
    const svg = btn.querySelector('svg');
    if (svg) {
      svg.setAttribute('fill', added ? 'var(--primary)' : 'none');
      svg.setAttribute('stroke', added ? 'var(--primary)' : 'currentColor');
    }
  }
  Toast.show(added ? 'Added to Wishlist' : 'Removed from Wishlist', 'heart');
  if (Store.getCurrentPage() === 'wishlist') {
    Router.navigate('wishlist');
  }
}

// ===== MODAL / BOTTOM SHEET =====
function showBottomSheet(id) {
  document.getElementById('overlay').classList.add('active');
  document.getElementById(id).classList.add('active');
}

function hideBottomSheet(id) {
  document.getElementById('overlay').classList.remove('active');
  if (id) {
    document.getElementById(id)?.classList.remove('active');
  } else {
    document.querySelectorAll('.bottom-sheet').forEach(s => s.classList.remove('active'));
  }
}

// ===== FORM VALIDATION =====
function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function validatePhone(phone) {
  return /^(\+233|0)[235789]\d{8}$/.test(String(phone || '').replace(/\s/g, ''));
}

// ===== DEBOUNCE =====
function debounce(fn, delay = 300) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

// ===== DISCOUNT PERCENTAGE =====
function discountPercent(original, current) {
  if (!original || original <= current) return 0;
  return Math.round(((original - current) / original) * 100);
}

// ===== SHARED INFO & SUPPORT MODALS =====
function ensureInfoSheet() {
  let sheet = document.getElementById('info-sheet');
  if (!sheet) {
    sheet = document.createElement('div');
    sheet.id = 'info-sheet';
    sheet.className = 'bottom-sheet';
    document.querySelector('.app-container').appendChild(sheet);
  }
  return sheet;
}

function openLegalModal(type) {
  const content = {
    terms: {
      title: 'Terms of Service',
      body: `
        <p><strong>1. Genuine Products:</strong> Every device sold by ElectroHub Ghana Ltd. is 100% authentic and backed by manufacturer warranty.</p>
        <p><strong>2. Pricing &amp; Payments:</strong> All prices are listed in Ghana Cedis (₵). Orders are confirmed once Mobile Money, Card, Bank Transfer, or Cash on Delivery verification completes.</p>
        <p><strong>3. Delivery:</strong> Standard delivery takes 3–5 business days across Ghana (free over ₵1,000); Express takes 1–2 days in Accra &amp; Kumasi.</p>
      `,
    },
    privacy: {
      title: 'Privacy Policy',
      body: `
        <p>ElectroHub collects only the name, phone number, email, and delivery address needed to process your orders and send delivery updates.</p>
        <p>Your password is salted and hashed using scrypt, and session cookies are HttpOnly. We never sell or share customer data with third-party marketers.</p>
      `,
    },
    warranty: {
      title: 'Warranty & 14-Day Return Policy',
      body: `
        <p><strong>14-Day Returns:</strong> Unused items in original packaging with all accessories can be returned or exchanged within 14 days of delivery.</p>
        <p><strong>12-Month Warranty:</strong> Laptops, phones, and tablets include a 12-month manufacturer hardware warranty handled through our Osu service desk.</p>
      `,
    },
    locations: {
      title: 'ElectroHub Store Locations',
      body: `
        <p><strong>Accra Flagship (Pickup &amp; Service):</strong><br>Oxford Street, Osu, Accra · Open Mon–Sat 8:30 AM – 7:00 PM · +233 30 200 0000</p>
        <p><strong>Kumasi Hub:</strong><br>Prempeh II Street, Adum, Kumasi · Open Mon–Sat 9:00 AM – 6:00 PM · +233 32 200 0000</p>
      `,
    },
  }[type] || { title: 'Information', body: '' };

  const sheet = ensureInfoSheet();
  sheet.innerHTML = `
    <div class="bottom-sheet__handle"></div>
    <div style="padding:0 16px 24px; max-height:80vh; overflow-y:auto;">
      <div style="font-size:18px; font-weight:800; color:var(--dark); margin-bottom:12px;">${content.title}</div>
      <div style="font-size:14px; color:var(--grey-1); line-height:1.7; display:flex; flex-direction:column; gap:12px;">
        ${content.body}
      </div>
      <button class="btn btn-primary btn-full" style="margin-top:20px;" onclick="hideBottomSheet('info-sheet')">Close</button>
    </div>
  `;
  showBottomSheet('info-sheet');
}

function openSupportModal(prefillOrderId = '', prefillSubject = '') {
  const user = Store.getUser();
  const sheet = ensureInfoSheet();
  sheet.innerHTML = `
    <div class="bottom-sheet__handle"></div>
    <div style="padding:0 16px 24px; max-height:85vh; overflow-y:auto;">
      <div style="font-size:18px; font-weight:800; color:var(--dark); margin-bottom:6px;">Help &amp; Customer Support</div>
      <p style="font-size:13px; color:var(--grey-2); margin-bottom:16px;">Send us a message and our Accra support team will respond shortly.</p>

      <div class="form-group">
        <label class="input-label">Your Name *</label>
        <input class="input" id="sup-name" value="${escapeHtml(user ? `${user.firstName} ${user.lastName}` : '')}" placeholder="e.g. Kwame Mensah">
      </div>
      <div class="form-group">
        <label class="input-label">Email</label>
        <input class="input" id="sup-email" type="email" value="${escapeHtml(user?.email || '')}" placeholder="you@email.com">
      </div>
      <div class="form-group">
        <label class="input-label">Order ID (Optional)</label>
        <input class="input" id="sup-order" value="${escapeHtml(prefillOrderId)}" placeholder="e.g. EH100240">
      </div>
      <div class="form-group">
        <label class="input-label">Subject *</label>
        <input class="input" id="sup-subject" value="${escapeHtml(prefillSubject)}" placeholder="e.g. Delivery update, Return request, Warranty">
      </div>
      <div class="form-group">
        <label class="input-label">Message *</label>
        <textarea class="input" id="sup-message" rows="3" placeholder="Tell us how we can help..."></textarea>
      </div>

      <div style="display:flex; gap:12px;">
        <button class="btn btn-ghost" style="flex:1;" onclick="hideBottomSheet('info-sheet')">Cancel</button>
        <button class="btn btn-primary" style="flex:2;" onclick="submitSupportModal()">Send Message</button>
      </div>
    </div>
  `;
  showBottomSheet('info-sheet');
}

async function submitSupportModal() {
  try {
    await Api.createSupportTicket({
      name: document.getElementById('sup-name').value,
      email: document.getElementById('sup-email').value,
      orderId: document.getElementById('sup-order').value,
      subject: document.getElementById('sup-subject').value,
      message: document.getElementById('sup-message').value,
    });
    hideBottomSheet('info-sheet');
    Toast.show('Support request submitted! Our team will reply soon.', 'success');
    if (Store.getCurrentPage() === 'profile') Router.refresh();
  } catch (err) {
    Toast.show(err.message, 'error');
  }
}
