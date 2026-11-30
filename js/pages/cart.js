// ===========================
// CART PAGE
// ===========================

function renderCartPage() {
  const cart = Store.getCart();
  const page = document.getElementById('page-cart');
  const subtotal = Store.getCartTotal();
  const promo = Store.getPromo();
  const discount = Store.getDiscountAmount();
  const discountedSubtotal = Math.max(0, subtotal - discount);
  const delivery = discountedSubtotal >= 1000 ? 0 : 50;
  const total = discountedSubtotal + delivery;

  page.innerHTML = `
    <div class="page-header">
      <button class="back-btn" onclick="Router.back('shop')">←</button>
      <span class="page-header__title">My Cart</span>
      ${cart.length ? `<button style="color:var(--error); font-size:13px; font-weight:600;" onclick="confirmClearCart()">Clear</button>` : ''}
    </div>

    ${cart.length === 0 ? `
      <div class="empty-state">
        <div class="empty-state__icon"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--grey-3)" stroke-width="1.5"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg></div>
        <div class="empty-state__title">Your cart is empty</div>
        <div class="empty-state__text">Add some products to get started</div>
        <button class="btn btn-primary" onclick="Router.navigate('shop')">Browse Products</button>
      </div>
    ` : `
      <div class="cart-desktop-layout">
        <!-- CART ITEMS -->
        <div style="padding:16px; display:flex; flex-direction:column; gap:12px;" id="cart-items">
          ${cart.map(item => renderCartItem(item)).join('')}
        </div>

        <div class="divider-thick"></div>

        <!-- ORDER SUMMARY -->
        <div class="cart-summary-card" style="padding:16px; background:var(--grey-5); border-radius:var(--radius-xl); margin:0 16px;">
          <div style="font-size:17px; font-weight:700; color:var(--dark); margin-bottom:16px;">Order Summary</div>

          <div style="display:flex; flex-direction:column; gap:12px;">
            <div style="display:flex; justify-content:space-between; font-size:14px;">
              <span style="color:var(--grey-2);">Subtotal (${Store.getCartCount()} items)</span>
              <span style="font-weight:600;">${formatPrice(subtotal)}</span>
            </div>
            ${promo ? `
              <div style="display:flex; justify-content:space-between; font-size:14px; color:var(--success);">
                <span>Promo (${escapeHtml(promo.code)} - ${promo.discountPct}%) <button onclick="removeCoupon()" style="color:var(--error); font-size:12px; margin-left:6px;">Remove</button></span>
                <span style="font-weight:700;">-${formatPrice(discount)}</span>
              </div>
            ` : ''}
            <div style="display:flex; justify-content:space-between; font-size:14px;">
              <span style="color:var(--grey-2);">Standard Delivery</span>
              <span style="font-weight:600; color:${delivery === 0 ? 'var(--success)' : 'var(--dark)'};">${delivery === 0 ? 'Free' : formatPrice(delivery)}</span>
            </div>
            <div class="divider" style="background:var(--grey-4);"></div>
            <div style="display:flex; justify-content:space-between; font-size:18px; font-weight:800;">
              <span>Total</span>
              <span style="color:var(--primary);">${formatPrice(total)}</span>
            </div>
          </div>

          <!-- COUPON -->
          <div style="margin-top:16px; display:flex; gap:8px;">
            <div class="input-group" style="flex:1;">
              <input class="input has-icon-left" id="coupon-input" type="text" placeholder="Promo code" value="${promo ? escapeHtml(promo.code) : ''}">
              <span class="input-icon"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7" stroke-width="3"/></svg></span>
            </div>
            <button class="btn btn-outline" onclick="applyCoupon()">Apply</button>
          </div>

          <div style="display:flex; gap:6px; flex-wrap:wrap; margin-top:10px;">
            ${['ELECTRO10', 'NEWUSER', 'SAVE20'].map(c => `
              <button class="chip" style="padding:4px 10px; font-size:11px; background:var(--white);" onclick="quickApplyCoupon('${c}')">${c}</button>
            `).join('')}
          </div>

          <div class="cart-desktop-cta" style="display:none; margin-top:16px;">
            <button class="btn btn-primary btn-full btn-lg" onclick="Router.navigate('checkout')">
              Proceed to Checkout →
            </button>
          </div>
        </div>
      </div>

      <div class="cart-mobile-cta" style="height:84px;"></div>

      <!-- STICKY CHECKOUT (Mobile) -->
      <div class="cart-mobile-cta" style="
        position:fixed; bottom:var(--bottom-nav-height);
        left:50%; transform:translateX(-50%);
        width:100%; max-width:var(--max-width);
        background:var(--white); padding:12px 16px;
        border-top:1px solid var(--grey-5);
        z-index:80;">
        <button class="btn btn-primary btn-full btn-lg" onclick="Router.navigate('checkout')">
          Proceed to Checkout — ${formatPrice(total)} →
        </button>
      </div>
    `}
  `;
}

function renderCartItem(item) {
  const safeColor = (item.color || '').replace(/'/g, "\\'");
  return `
    <div class="card" style="padding:12px;">
      <div style="display:flex; gap:12px; align-items:flex-start;">
        <div style="
          width:80px; height:80px; border-radius:12px;
          background:var(--grey-5); flex-shrink:0;
          display:flex; align-items:center; justify-content:center;
          padding:8px; cursor:pointer;"
          onclick="Router.navigate('product', {id: ${item.id}})">
          ${renderProductVisual(item)}
        </div>

        <div style="flex:1; min-width:0;">
          <div style="font-size:14px; font-weight:600; color:var(--dark); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; cursor:pointer;" onclick="Router.navigate('product', {id: ${item.id}})">${escapeHtml(item.name)}</div>
          ${item.color ? `<div style="font-size:12px; color:var(--grey-2); margin-top:2px;">${escapeHtml(item.color)}</div>` : ''}
          <div style="font-size:16px; font-weight:700; color:var(--primary); margin-top:4px;">${formatPrice(item.price)}</div>

          <div style="display:flex; align-items:center; justify-content:space-between; margin-top:10px;">
            <div class="qty-control" style="transform:scale(0.9); transform-origin:left center;">
              <button class="qty-btn" onclick="cartQtyChange(${item.id}, '${safeColor}', ${item.qty - 1})">−</button>
              <span class="qty-value">${item.qty}</span>
              <button class="qty-btn" onclick="cartQtyChange(${item.id}, '${safeColor}', ${item.qty + 1})">+</button>
            </div>
            <button style="color:var(--error); font-size:13px; font-weight:600; display:flex; align-items:center; gap:4px;" onclick="removeCartItem(${item.id}, '${safeColor}')">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/></svg>
              Remove
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
}

function cartQtyChange(productId, color, newQty) {
  Store.updateCartQty(productId, color || null, newQty);
  renderCartPage();
}

function removeCartItem(productId, color) {
  Store.removeFromCart(productId, color || null);
  Toast.show('Item removed from cart', 'info');
  renderCartPage();
}

function confirmClearCart() {
  if (confirm('Clear all items from cart?')) {
    Store.clearCart();
    renderCartPage();
    Toast.show('Cart cleared', 'info');
  }
}

function quickApplyCoupon(code) {
  const inp = document.getElementById('coupon-input');
  if (inp) inp.value = code;
  applyCoupon();
}

async function applyCoupon() {
  const code = document.getElementById('coupon-input')?.value?.trim().toUpperCase();
  if (!code) return;
  try {
    const res = await Api.validatePromo(code, Store.getCartTotal());
    Store.setPromo({ code: res.code, discountPct: res.discountPct, discountAmount: res.discountAmount });
    Toast.show(`${res.discountPct}% discount (${res.code}) applied!`, 'success');
    renderCartPage();
  } catch (err) {
    Toast.show(err.message || 'Invalid promo code', 'error');
  }
}

function removeCoupon() {
  Store.clearPromo();
  Toast.show('Promo code removed', 'info');
  renderCartPage();
}

Router.register('cart', renderCartPage);
