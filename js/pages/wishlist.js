// ===========================
// WISHLIST PAGE
// ===========================

function renderWishlistPage() {
  const wishlistIds = Store.getWishlist();
  const products = wishlistIds.map(id => getProductById(id)).filter(Boolean);

  document.getElementById('page-wishlist').innerHTML = `
    <div class="page-header">
      <button class="back-btn" onclick="Router.back('home')">←</button>
      <span class="page-header__title">My Wishlist</span>
      ${products.length ? `<span style="font-size:14px; color:var(--grey-2);">${products.length} item${products.length > 1 ? 's' : ''}</span>` : ''}
    </div>

    ${products.length === 0 ? `
      <div class="empty-state">
        <div class="empty-state__icon"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--grey-3)" stroke-width="1.5"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg></div>
        <div class="empty-state__title">Your wishlist is empty</div>
        <div class="empty-state__text">Save items you love and come back to them later</div>
        <button class="btn btn-primary" onclick="Router.navigate('shop')">Explore Products</button>
      </div>
    ` : `
      <div style="padding:12px 16px; border-bottom:1px solid var(--grey-5);">
        <button class="btn btn-primary btn-full" onclick="addAllToCart()">
          Add All to Cart
        </button>
      </div>

      <div style="padding:16px; display:flex; flex-direction:column; gap:12px;">
        ${products.map(p => renderWishlistItem(p)).join('')}
      </div>
    `}
  `;
}

function renderWishlistItem(product) {
  return `
    <div class="card" style="padding:14px; display:flex; align-items:center; gap:12px;" id="wish-${product.id}">
      <div style="
        width:72px; height:72px; border-radius:12px;
        background:var(--grey-5); flex-shrink:0;
        display:flex; align-items:center; justify-content:center;
        padding:6px; cursor:pointer;"
        onclick="Router.navigate('product', {id: ${product.id}})">
        ${renderProductVisual(product)}
      </div>

      <div style="flex:1; min-width:0;">
        <div style="font-size:14px; font-weight:600; color:var(--dark); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; cursor:pointer;" onclick="Router.navigate('product', {id: ${product.id}})">${escapeHtml(product.name)}</div>
        <div style="display:flex; align-items:center; gap:8px; margin-top:4px;">
          <span style="font-size:16px; font-weight:700; color:var(--primary);">${formatPrice(product.price)}</span>
          ${product.oldPrice ? `<span style="font-size:12px; color:var(--grey-3); text-decoration:line-through;">${formatPrice(product.oldPrice)}</span>` : ''}
        </div>
        <div style="display:flex; align-items:center; gap:4px; margin-top:4px; font-size:12px; color:var(--grey-2);">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="var(--primary)" stroke="none"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg><span>${product.rating}</span>
          <span style="color:${product.stock <= 5 ? 'var(--error)' : 'var(--success)'}; margin-left:8px;">
            ${product.stock <= 0 ? 'Out of Stock' : product.stock <= 5 ? `Only ${product.stock} left` : 'In Stock'}
          </span>
        </div>

        <div style="display:flex; gap:8px; margin-top:10px;">
          <button class="btn btn-primary btn-sm" style="flex:1;" onclick="addWishlistItemToCart(${product.id})" ${product.stock <= 0 ? 'disabled' : ''}>
            ${product.stock <= 0 ? 'Sold Out' : 'Add to Cart'}
          </button>
          <button class="btn btn-ghost btn-sm" onclick="removeFromWishlist(${product.id})" aria-label="Remove">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/></svg>
          </button>
        </div>
      </div>
    </div>
  `;
}

function addWishlistItemToCart(productId) {
  if (Store.addToCart(productId)) {
    Toast.show('Added to cart!', 'cart');
  }
}

function addAllToCart() {
  const wishlist = Store.getWishlist();
  let count = 0;
  wishlist.forEach(id => {
    if (Store.addToCart(id)) count++;
  });
  Toast.show(`${count} item${count !== 1 ? 's' : ''} added to cart!`, 'cart');
}

function removeFromWishlist(productId) {
  Store.toggleWishlist(productId);
  const el = document.getElementById(`wish-${productId}`);
  if (el) el.remove();
  Toast.show('Removed from wishlist', 'info');

  if (Store.getWishlist().length === 0) {
    renderWishlistPage();
  }
}

Router.register('wishlist', renderWishlistPage);
