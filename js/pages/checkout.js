// ===========================
// CHECKOUT PAGE
// ===========================

let checkoutStep = 1;
let selectedPayment = 'momo';
let checkoutForm = {
  customerName: '',
  customerPhone: '',
  customerEmail: '',
  region: 'Greater Accra',
  city: '',
  digitalAddress: '',
  deliveryNote: '',
  deliveryMethod: 'standard',
  momoPhone: '',
  momoNetwork: 'MTN Mobile Money',
  cardNumber: '',
  cardExpiry: '',
  cardCvv: '',
  cardHolder: '',
};

function renderCheckoutPage() {
  const cart = Store.getCart();
  if (cart.length === 0) {
    Router.navigate('cart');
    return;
  }

  const user = Store.getUser();
  const defAddr = Store.getAddresses().find(a => a.isDefault) || Store.getAddresses()[0];

  checkoutForm.customerName = checkoutForm.customerName || defAddr?.fullName || (user ? `${user.firstName} ${user.lastName}` : '');
  checkoutForm.customerPhone = checkoutForm.customerPhone || defAddr?.phone || user?.phone || '';
  checkoutForm.customerEmail = checkoutForm.customerEmail || user?.email || '';
  checkoutForm.region = defAddr?.region || checkoutForm.region || 'Greater Accra';
  checkoutForm.city = checkoutForm.city || defAddr?.city || '';
  checkoutForm.digitalAddress = checkoutForm.digitalAddress || defAddr?.digitalAddress || '';
  checkoutForm.momoPhone = checkoutForm.momoPhone || checkoutForm.customerPhone || '';

  checkoutStep = 1;
  renderCheckoutStep();
}

function getCheckoutTotals() {
  const subtotal = Store.getCartTotal();
  const discount = Store.getDiscountAmount();
  const discounted = Math.max(0, subtotal - discount);
  let delivery = 0;
  if (checkoutForm.deliveryMethod === 'express') delivery = 80;
  else if (checkoutForm.deliveryMethod === 'standard') delivery = discounted >= 1000 ? 0 : 50;
  return { subtotal, discount, delivery, total: discounted + delivery };
}

function renderCheckoutStep() {
  const steps = ['Delivery', 'Payment', 'Review'];
  const cart = Store.getCart();
  const { subtotal, discount, delivery, total } = getCheckoutTotals();

  document.getElementById('page-checkout').innerHTML = `
    <div class="page-header">
      <button class="back-btn" onclick="${checkoutStep > 1 ? 'prevCheckoutStep()' : "Router.navigate('cart')"}">←</button>
      <span class="page-header__title">Checkout</span>
    </div>

    <!-- STEPS INDICATOR -->
    <div style="display:flex; align-items:center; padding:16px; gap:0;">
      ${steps.map((s, i) => `
        <div style="display:flex; align-items:center; flex:1;">
          <div style="display:flex; flex-direction:column; align-items:center; gap:4px;">
            <div style="
              width:28px; height:28px; border-radius:50%;
              background:${i + 1 <= checkoutStep ? 'var(--primary)' : 'var(--grey-5)'};
              color:${i + 1 <= checkoutStep ? 'white' : 'var(--grey-3)'};
              display:flex; align-items:center; justify-content:center;
              font-size:12px; font-weight:700;">
              ${i + 1 < checkoutStep ? '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>' : i + 1}
            </div>
            <span style="font-size:11px; color:${i + 1 === checkoutStep ? 'var(--primary)' : 'var(--grey-3)'}; font-weight:600;">${s}</span>
          </div>
          ${i < steps.length - 1 ? `
            <div style="flex:1; height:2px; background:${i + 1 < checkoutStep ? 'var(--primary)' : 'var(--grey-4)'}; margin:0 4px; margin-bottom:20px;"></div>
          ` : ''}
        </div>
      `).join('')}
    </div>

    <!-- STEP CONTENT + DESKTOP SUMMARY -->
    <div class="checkout-desktop-layout">
      <div style="padding:0 16px;">
        ${checkoutStep === 1 ? renderDeliveryStep() : ''}
        ${checkoutStep === 2 ? renderPaymentStep() : ''}
        ${checkoutStep === 3 ? renderReviewStep(cart, subtotal, discount, delivery, total) : ''}

        ${checkoutStep < 3 ? `
          <div style="
            margin:16px 0; padding:16px; background:var(--grey-5);
            border-radius:var(--radius-lg);
            display:flex; justify-content:space-between; align-items:center;">
            <div>
              <div style="font-size:12px; color:var(--grey-2);">${Store.getCartCount()} item(s)</div>
              <div id="checkout-mini-total" style="font-size:18px; font-weight:800; color:var(--dark);">Total: ${formatPrice(total)}</div>
            </div>
            <button class="btn btn-primary" onclick="nextCheckoutStep()">
              ${checkoutStep === 1 ? 'Next: Payment →' : 'Review Order →'}
            </button>
          </div>
        ` : ''}
      </div>

      <aside class="checkout-desktop-sidebar" style="display:none; padding:20px; background:var(--grey-5); border-radius:var(--radius-xl);">
        <div style="font-size:16px; font-weight:800; color:var(--dark); margin-bottom:14px;">In Your Bag (${Store.getCartCount()})</div>
        <div style="display:flex; flex-direction:column; gap:10px; margin-bottom:14px;">
          ${cart.map(item => `
            <div style="display:flex; align-items:center; gap:10px;">
              <div style="width:40px; height:40px; background:var(--white); border-radius:8px; padding:4px; flex-shrink:0;">${renderProductVisual(item)}</div>
              <div style="flex:1; min-width:0; font-size:13px;">
                <div style="font-weight:600; color:var(--dark); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${escapeHtml(item.name)}</div>
                <div style="color:var(--grey-2);">Qty ${item.qty}</div>
              </div>
              <div style="font-size:13px; font-weight:700; color:var(--dark);">${formatPrice(item.price * item.qty)}</div>
            </div>
          `).join('')}
        </div>
        <div class="divider" style="background:var(--grey-4);"></div>
        <div style="display:flex; justify-content:space-between; font-size:13px; margin-bottom:6px;"><span style="color:var(--grey-2);">Subtotal</span><span>${formatPrice(subtotal)}</span></div>
        ${discount > 0 ? `<div style="display:flex; justify-content:space-between; font-size:13px; color:var(--success); margin-bottom:6px;"><span>Promo Discount</span><span>-${formatPrice(discount)}</span></div>` : ''}
        <div style="display:flex; justify-content:space-between; font-size:13px; margin-bottom:10px;"><span style="color:var(--grey-2);">Delivery</span><span>${delivery === 0 ? 'Free' : formatPrice(delivery)}</span></div>
        <div style="display:flex; justify-content:space-between; font-size:17px; font-weight:800; color:var(--dark);"><span>Total</span><span style="color:var(--primary);">${formatPrice(total)}</span></div>
      </aside>
    </div>

    <div style="height:24px;"></div>
  `;
}

function renderDeliveryStep() {
  return `
    <div style="font-size:17px; font-weight:700; color:var(--dark); margin-bottom:16px;">Delivery Address</div>

    <div class="form-group">
      <label class="input-label">Full Name *</label>
      <input class="input" id="del-name" type="text" placeholder="e.g. Kwame Mensah" value="${escapeHtml(checkoutForm.customerName)}">
    </div>
    <div class="form-group">
      <label class="input-label">Phone Number *</label>
      <input class="input" id="del-phone" type="tel" placeholder="+233 24 000 0000" value="${escapeHtml(checkoutForm.customerPhone)}">
    </div>
    <div class="form-group">
      <label class="input-label">Email (for receipt)</label>
      <input class="input" id="del-email" type="email" placeholder="you@email.com" value="${escapeHtml(checkoutForm.customerEmail)}">
    </div>
    <div class="form-group">
      <label class="input-label">Region</label>
      <select class="input" id="del-region">
        ${['Greater Accra', 'Ashanti', 'Western', 'Central', 'Eastern', 'Northern', 'Volta', 'Bono', 'Upper East', 'Upper West'].map(r =>
          `<option ${checkoutForm.region === r ? 'selected' : ''}>${r}</option>`
        ).join('')}
      </select>
    </div>
    <div class="form-group">
      <label class="input-label">City / Town *</label>
      <input class="input" id="del-city" type="text" placeholder="e.g. East Legon, Accra" value="${escapeHtml(checkoutForm.city)}">
    </div>
    <div class="form-group">
      <label class="input-label">GhanaPost GPS / Digital Address (Optional)</label>
      <input class="input" id="del-address" type="text" placeholder="e.g. GA-123-4567" value="${escapeHtml(checkoutForm.digitalAddress)}">
    </div>
    <div class="form-group">
      <label class="input-label">Delivery Note (Optional)</label>
      <input class="input" id="del-note" type="text" placeholder="e.g. Blue gate, opposite the church" value="${escapeHtml(checkoutForm.deliveryNote)}">
    </div>

    <div style="font-size:17px; font-weight:700; color:var(--dark); margin:8px 0 16px;">Delivery Method</div>
    ${renderDeliveryOptions()}
  `;
}

function renderDeliveryOptions() {
  const options = [
    { id: 'standard', label: 'Standard Delivery', desc: '3–5 business days', price: 'Free (over ₵1,000) / ₵50' },
    { id: 'express', label: 'Express Delivery', desc: '1–2 business days', price: '₵80' },
    { id: 'pickup', label: 'Store Pickup (Osu, Accra)', desc: 'Ready in 2 hours', price: 'Free' },
  ];

  return options.map(o => `
    <label class="delivery-option-label" style="
      display:flex; align-items:center; justify-content:space-between;
      padding:14px; border:1.5px solid ${checkoutForm.deliveryMethod === o.id ? 'var(--primary)' : 'var(--grey-4)'};
      border-radius:var(--radius-md); margin-bottom:10px; cursor:pointer;"
      onclick="selectDeliveryMethod('${o.id}', this)">
      <div style="display:flex; align-items:center; gap:12px;">
        <input type="radio" name="delivery" value="${o.id}" ${checkoutForm.deliveryMethod === o.id ? 'checked' : ''} style="accent-color:var(--primary);">
        <div>
          <div style="font-size:14px; font-weight:600; color:var(--dark);">${o.label}</div>
          <div style="font-size:12px; color:var(--grey-2);">${o.desc}</div>
        </div>
      </div>
      <span style="font-size:12px; font-weight:600; color:var(--primary); text-align:right;">${o.price}</span>
    </label>
  `).join('');
}

function selectDeliveryMethod(method, labelEl) {
  checkoutForm.deliveryMethod = method;
  document.querySelectorAll('.delivery-option-label').forEach(el => {
    el.style.borderColor = 'var(--grey-4)';
  });
  if (labelEl) labelEl.style.borderColor = 'var(--primary)';
  const { total } = getCheckoutTotals();
  const mini = document.getElementById('checkout-mini-total');
  if (mini) mini.textContent = `Total: ${formatPrice(total)}`;
}

function renderPaymentStep() {
  const methods = [
    { id: 'momo', label: 'Mobile Money', desc: 'MTN, Telecel, AirtelTigo', icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="2" width="14" height="20" rx="2" ry="2"/><line x1="12" y1="18" x2="12.01" y2="18" stroke-width="2.5"/></svg>` },
    { id: 'card', label: 'Debit / Credit Card', desc: 'Visa, Mastercard, GhIPSS', icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>` },
    { id: 'cod', label: 'Cash on Delivery', desc: 'Pay when you receive', icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>` },
    { id: 'bank', label: 'Bank Transfer', desc: 'Direct GCB / Ecobank transfer', icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="3" y1="22" x2="21" y2="22"/><line x1="6" y1="18" x2="6" y2="11"/><line x1="10" y1="18" x2="10" y2="11"/><line x1="14" y1="18" x2="14" y2="11"/><line x1="18" y1="18" x2="18" y2="11"/><polygon points="12 2 20 7 4 7"/></svg>` },
  ];

  return `
    <div style="font-size:17px; font-weight:700; color:var(--dark); margin-bottom:16px;">Payment Method</div>
    ${methods.map(m => `
      <label class="payment-option-label" style="
        display:flex; align-items:center; gap:14px;
        padding:16px; border:1.5px solid ${selectedPayment === m.id ? 'var(--primary)' : 'var(--grey-4)'};
        border-radius:var(--radius-md); margin-bottom:10px; cursor:pointer;"
        onclick="selectPayment('${m.id}', this)">
        <input type="radio" name="payment" value="${m.id}" ${selectedPayment === m.id ? 'checked' : ''} style="accent-color:var(--primary);">
        <span style="color:var(--grey-1);">${m.icon}</span>
        <div>
          <div style="font-size:14px; font-weight:600; color:var(--dark);">${m.label}</div>
          <div style="font-size:12px; color:var(--grey-2);">${m.desc}</div>
        </div>
      </label>
    `).join('')}

    <div id="momo-fields" style="display:${selectedPayment === 'momo' ? 'block' : 'none'}; margin-top:8px;">
      <div class="form-group">
        <label class="input-label">Mobile Money Number *</label>
        <input class="input" id="momo-phone" type="tel" placeholder="024 400 0000" value="${escapeHtml(checkoutForm.momoPhone)}">
      </div>
      <div class="form-group">
        <label class="input-label">Network</label>
        <select class="input" id="momo-network">
          ${['MTN Mobile Money', 'Telecel Cash', 'AirtelTigo Money'].map(n =>
            `<option ${checkoutForm.momoNetwork === n ? 'selected' : ''}>${n}</option>`
          ).join('')}
        </select>
      </div>
    </div>

    <div id="card-fields" style="display:${selectedPayment === 'card' ? 'block' : 'none'}; margin-top:8px;">
      <div class="form-group">
        <label class="input-label">Card Number *</label>
        <input class="input" id="card-number" type="text" placeholder="1234 5678 9012 3456" maxlength="19" value="${escapeHtml(checkoutForm.cardNumber)}">
      </div>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
        <div class="form-group">
          <label class="input-label">Expiry Date *</label>
          <input class="input" id="card-expiry" type="text" placeholder="MM/YY" maxlength="5" value="${escapeHtml(checkoutForm.cardExpiry)}">
        </div>
        <div class="form-group">
          <label class="input-label">CVV *</label>
          <input class="input" id="card-cvv" type="password" placeholder="123" maxlength="4" value="${escapeHtml(checkoutForm.cardCvv)}">
        </div>
      </div>
      <div class="form-group">
        <label class="input-label">Cardholder Name *</label>
        <input class="input" id="card-holder" type="text" placeholder="As on card" value="${escapeHtml(checkoutForm.cardHolder)}">
      </div>
    </div>

    <div id="bank-info" style="display:${selectedPayment === 'bank' ? 'block' : 'none'}; margin-top:8px; padding:14px; background:var(--grey-5); border-radius:var(--radius-md); font-size:13px; color:var(--grey-1); line-height:1.6;">
      <strong>ElectroHub Ghana Ltd.</strong><br>
      Bank: Ecobank Ghana · Osu Branch<br>
      Account: 1441002389012<br>
      Use your Order ID as transfer reference.
    </div>
  `;
}

function selectPayment(method, label) {
  selectedPayment = method;
  document.querySelectorAll('[name="payment"]').forEach(r => { r.checked = r.value === method; });
  document.querySelectorAll('.payment-option-label').forEach(l => { l.style.borderColor = 'var(--grey-4)'; });
  if (label) label.style.borderColor = 'var(--primary)';

  const momoFields = document.getElementById('momo-fields');
  const cardFields = document.getElementById('card-fields');
  const bankInfo = document.getElementById('bank-info');
  if (momoFields) momoFields.style.display = method === 'momo' ? 'block' : 'none';
  if (cardFields) cardFields.style.display = method === 'card' ? 'block' : 'none';
  if (bankInfo) bankInfo.style.display = method === 'bank' ? 'block' : 'none';
}

function renderReviewStep(cart, subtotal, discount, delivery, total) {
  const promo = Store.getPromo();
  const paymentNames = { momo: 'Mobile Money', card: 'Card', cod: 'Cash on Delivery', bank: 'Bank Transfer' };
  const deliveryNames = { standard: 'Standard Delivery', express: 'Express Delivery', pickup: 'Store Pickup' };

  return `
    <div style="font-size:17px; font-weight:700; color:var(--dark); margin-bottom:16px;">Order Review</div>

    <!-- Shipping & Payment Summary -->
    <div style="padding:14px; background:var(--grey-5); border-radius:var(--radius-md); margin-bottom:16px; font-size:13px; line-height:1.6;">
      <div style="font-weight:700; color:var(--dark);">${escapeHtml(checkoutForm.customerName)} · ${escapeHtml(checkoutForm.customerPhone)}</div>
      <div style="color:var(--grey-2);">${checkoutForm.deliveryMethod === 'pickup' ? 'Store Pickup — Osu, Accra' : `${escapeHtml(checkoutForm.city)}, ${escapeHtml(checkoutForm.region)}`} ${checkoutForm.digitalAddress ? `(${escapeHtml(checkoutForm.digitalAddress)})` : ''}</div>
      <div style="color:var(--primary); font-weight:600; margin-top:4px;">${deliveryNames[checkoutForm.deliveryMethod]} · ${paymentNames[selectedPayment]}</div>
    </div>

    <!-- Items -->
    <div style="display:flex; flex-direction:column; gap:12px; margin-bottom:16px;">
      ${cart.map(item => `
        <div style="display:flex; align-items:center; gap:12px; padding:12px; background:var(--grey-5); border-radius:var(--radius-md);">
          <div style="width:44px; height:44px; flex-shrink:0;">${renderProductVisual(item)}</div>
          <div style="flex:1; min-width:0;">
            <div style="font-size:14px; font-weight:600; color:var(--dark);">${escapeHtml(item.name)}</div>
            ${item.color ? `<div style="font-size:12px; color:var(--grey-2);">${escapeHtml(item.color)}</div>` : ''}
            <div style="font-size:13px; color:var(--grey-2);">Qty: ${item.qty}</div>
          </div>
          <span style="font-size:14px; font-weight:700; color:var(--primary);">${formatPrice(item.price * item.qty)}</span>
        </div>
      `).join('')}
    </div>

    <!-- Summary -->
    <div style="background:var(--grey-5); border-radius:var(--radius-lg); padding:16px; margin-bottom:16px;">
      <div style="display:flex; justify-content:space-between; font-size:14px; margin-bottom:8px;">
        <span style="color:var(--grey-2);">Subtotal</span>
        <span style="font-weight:600;">${formatPrice(subtotal)}</span>
      </div>
      ${discount > 0 ? `
        <div style="display:flex; justify-content:space-between; font-size:14px; margin-bottom:8px; color:var(--success);">
          <span>Promo (${escapeHtml(promo?.code || '')})</span>
          <span style="font-weight:700;">-${formatPrice(discount)}</span>
        </div>
      ` : ''}
      <div style="display:flex; justify-content:space-between; font-size:14px; margin-bottom:8px;">
        <span style="color:var(--grey-2);">Delivery</span>
        <span style="font-weight:600; color:${delivery === 0 ? 'var(--success)' : 'var(--dark)'};">${delivery === 0 ? 'Free' : formatPrice(delivery)}</span>
      </div>
      <div style="height:1px; background:var(--grey-4); margin:12px 0;"></div>
      <div style="display:flex; justify-content:space-between; font-size:18px; font-weight:800;">
        <span>Total</span>
        <span style="color:var(--primary);">${formatPrice(total)}</span>
      </div>
    </div>

    <button id="place-order-btn" class="btn btn-primary btn-full btn-lg" onclick="placeOrder()">
      Place Order — ${formatPrice(total)}
    </button>
    <p style="text-align:center; font-size:12px; color:var(--grey-2); margin-top:12px;">
      Secured by ElectroHub Checkout
    </p>
  `;
}

function nextCheckoutStep() {
  if (checkoutStep === 1) {
    checkoutForm.customerName = document.getElementById('del-name')?.value?.trim() || '';
    checkoutForm.customerPhone = document.getElementById('del-phone')?.value?.trim() || '';
    checkoutForm.customerEmail = document.getElementById('del-email')?.value?.trim() || '';
    checkoutForm.region = document.getElementById('del-region')?.value || 'Greater Accra';
    checkoutForm.city = document.getElementById('del-city')?.value?.trim() || '';
    checkoutForm.digitalAddress = document.getElementById('del-address')?.value?.trim() || '';
    checkoutForm.deliveryNote = document.getElementById('del-note')?.value?.trim() || '';

    if (!checkoutForm.customerName || !checkoutForm.customerPhone) {
      Toast.show('Please enter your full name and phone number', 'error');
      return;
    }
    if (checkoutForm.deliveryMethod !== 'pickup' && !checkoutForm.city) {
      Toast.show('Please enter your city or town for delivery', 'error');
      return;
    }
  } else if (checkoutStep === 2) {
    if (selectedPayment === 'momo') {
      checkoutForm.momoPhone = document.getElementById('momo-phone')?.value?.trim() || '';
      checkoutForm.momoNetwork = document.getElementById('momo-network')?.value || 'MTN Mobile Money';
      if (!checkoutForm.momoPhone) {
        Toast.show('Please enter your Mobile Money number', 'error');
        return;
      }
    } else if (selectedPayment === 'card') {
      checkoutForm.cardNumber = document.getElementById('card-number')?.value?.trim() || '';
      checkoutForm.cardExpiry = document.getElementById('card-expiry')?.value?.trim() || '';
      checkoutForm.cardCvv = document.getElementById('card-cvv')?.value?.trim() || '';
      checkoutForm.cardHolder = document.getElementById('card-holder')?.value?.trim() || '';
      if (checkoutForm.cardNumber.replace(/\s/g, '').length < 12 || !checkoutForm.cardExpiry || !checkoutForm.cardCvv || !checkoutForm.cardHolder) {
        Toast.show('Please complete your card details', 'error');
        return;
      }
    }
  }

  checkoutStep = Math.min(checkoutStep + 1, 3);
  renderCheckoutStep();
  document.getElementById('page-checkout').scrollTop = 0;
}

function prevCheckoutStep() {
  checkoutStep = Math.max(checkoutStep - 1, 1);
  renderCheckoutStep();
}

async function placeOrder() {
  if (selectedPayment === 'momo' || selectedPayment === 'card') {
    const { total } = getCheckoutTotals();
    const sheet = ensureInfoSheet();
    const isMomo = selectedPayment === 'momo';
    sheet.innerHTML = `
      <div class="bottom-sheet__handle"></div>
      <div style="padding:8px 20px 28px; text-align:center;">
        <div style="width:56px; height:56px; border-radius:50%; background:var(--primary-bg); color:var(--primary); display:flex; align-items:center; justify-content:center; margin:0 auto 12px;">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
        </div>
        <div style="font-size:18px; font-weight:800; color:var(--dark);">
          ${isMomo ? 'Authorize Mobile Money' : 'Verify Card Payment'}
        </div>
        <p style="font-size:13px; color:var(--grey-2); margin:8px 0 16px; line-height:1.6;">
          ${isMomo
            ? `A payment prompt for <strong>${formatPrice(total)}</strong> is ready for <strong>${escapeHtml(checkoutForm.momoPhone)}</strong> (${escapeHtml(checkoutForm.momoNetwork)}).`
            : `Confirming charge of <strong>${formatPrice(total)}</strong> on card ending in <strong>${escapeHtml(checkoutForm.cardNumber.slice(-4) || '3456')}</strong>.`}
        </p>
        <div style="display:flex; gap:10px;">
          <button class="btn btn-ghost" style="flex:1;" onclick="hideBottomSheet('info-sheet')">Cancel</button>
          <button class="btn btn-primary" style="flex:2;" onclick="confirmAuthorizedOrder()">Confirm Payment</button>
        </div>
      </div>
    `;
    showBottomSheet('info-sheet');
    return;
  }
  await confirmAuthorizedOrder();
}

async function confirmAuthorizedOrder() {
  hideBottomSheet('info-sheet');
  const btn = document.getElementById('place-order-btn');
  if (btn) {
    btn.disabled = true;
    btn.textContent = 'Processing Order...';
  }

  try {
    const { order } = await Api.placeOrder({
      items: Store.getCart().map(i => ({ id: i.id, qty: i.qty, color: i.color })),
      customerName: checkoutForm.customerName,
      customerPhone: checkoutForm.customerPhone,
      customerEmail: checkoutForm.customerEmail,
      region: checkoutForm.region,
      city: checkoutForm.city,
      digitalAddress: checkoutForm.digitalAddress,
      deliveryNote: checkoutForm.deliveryNote,
      deliveryMethod: checkoutForm.deliveryMethod,
      paymentMethod: selectedPayment,
      promoCode: Store.getPromo()?.code || '',
    });

    Store.upsertOrder(order);
    Store.clearCart();
    await Store.syncFromServer();

    const paymentLabel = { momo: 'Mobile Money', card: 'Card', cod: 'Cash on Delivery', bank: 'Bank Transfer' };

    document.getElementById('page-checkout').innerHTML = `
      <div style="
        display:flex; flex-direction:column; align-items:center;
        justify-content:center; padding:48px 24px;
        min-height:80vh; text-align:center; gap:16px;">
        <div style="width:80px; height:80px; background:var(--success); border-radius:50%; display:flex; align-items:center; justify-content:center; animation:bounceIn 0.5s ease;">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>
        </div>
        <div style="font-size:24px; font-weight:800; color:var(--dark);">Order Placed!</div>
        <div style="font-size:14px; color:var(--grey-2); line-height:1.6;">
          Your order <strong style="color:var(--primary);">#${escapeHtml(order.id)}</strong> has been confirmed.
          <br>Payment Ref: <code>${escapeHtml(order.paymentReference)}</code>
        </div>
        <div style="
          background:var(--grey-5); border-radius:var(--radius-lg);
          padding:16px; width:100%; max-width:320px;
          display:flex; flex-direction:column; gap:8px; font-size:14px;">
          <div style="display:flex; justify-content:space-between;">
            <span style="color:var(--grey-2);">Total</span>
            <span style="font-weight:700; color:var(--primary);">${formatPrice(order.total)}</span>
          </div>
          <div style="display:flex; justify-content:space-between;">
            <span style="color:var(--grey-2);">Payment</span>
            <span style="font-weight:600;">${paymentLabel[order.paymentMethod] || order.paymentMethod} (${escapeHtml(order.paymentStatus)})</span>
          </div>
          <div style="display:flex; justify-content:space-between;">
            <span style="color:var(--grey-2);">Status</span>
            <span style="font-weight:600; color:var(--success);">${escapeHtml(order.status)}</span>
          </div>
        </div>
        <button class="btn btn-primary btn-lg" style="margin-top:8px; min-width:220px;" onclick="Router.navigate('tracking', {orderId: '${escapeHtml(order.id)}'})">
          Track Order →
        </button>
        <button class="btn btn-outline btn-lg" style="min-width:220px;" onclick="window.print()">
          Print Receipt
        </button>
        <button class="btn btn-ghost btn-lg" style="min-width:220px;" onclick="Router.navigate('home')">
          Continue Shopping
        </button>
      </div>
    `;
  } catch (err) {
    Toast.show(err.message || 'Could not place order', 'error');
    if (btn) {
      btn.disabled = false;
      const { total } = getCheckoutTotals();
      btn.textContent = `Place Order — ${formatPrice(total)}`;
    }
  }
}

Router.register('checkout', renderCheckoutPage);
