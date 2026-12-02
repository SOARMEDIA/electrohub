// ===========================
// PRODUCT DETAIL PAGE
// ===========================

let currentProductId = null;
let selectedColor = null;
let selectedQty = 1;
let reviewRating = 5;

async function renderProductPage(data = {}) {
  const { id } = data;
  let product = getProductById(id);

  if (!product) {
    Router.navigate('shop');
    return;
  }

  drawProductDetail(product);

  try {
    const res = await Api.getProduct(product.id);
    if (res.product && currentProductId === product.id && Store.getCurrentPage() === 'product') {
      const idx = PRODUCTS.findIndex(p => p.id === res.product.id);
      if (idx > -1) PRODUCTS[idx] = res.product;
      drawProductDetail(res.product);
    }
  } catch {
    // offline fallback already rendered
  }
}

function drawProductDetail(product) {
  currentProductId = product.id;
  selectedColor = product.colors ? product.colors[0] : null;
  selectedQty = product.stock > 0 ? 1 : 0;
  reviewRating = 5;

  const inWishlist = Store.isInWishlist(product.id);
  const inCompare = Store.isInCompare(product.id);
  const reviews = getProductReviews(product.id);
  const discount = product.oldPrice ? discountPercent(product.oldPrice, product.price) : 0;
  const related = PRODUCTS.filter(p => p.category === product.category && p.id !== product.id).slice(0, 4);
  const outOfStock = product.stock <= 0;
  const gallery = (Array.isArray(product.gallery) && product.gallery.length)
    ? product.gallery
    : (product.imageUrl ? [product.imageUrl] : []);

  document.getElementById('page-product').innerHTML = `
    <!-- HEADER -->
    <div style="display:flex; align-items:center; justify-content:space-between; padding:16px; position:sticky; top:0; background:var(--white); z-index:50; border-bottom:1px solid var(--grey-5);">
      <button class="back-btn" onclick="Router.back('shop')">←</button>
      <span style="font-size:16px; font-weight:700; color:var(--dark); flex:1; text-align:center; margin:0 8px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${escapeHtml(product.name)}</span>
      <div style="display:flex; gap:4px;">
        <button class="icon-btn" id="detail-wishlist-btn" onclick="handleWishlistToggle(${product.id}, this)" style="color:var(--primary);" aria-label="Wishlist">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="${inWishlist ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
        </button>
        <button class="icon-btn" onclick="Router.navigate('cart')" style="position:relative;" aria-label="Cart">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
          <span class="count-badge cart-count" style="display:none">0</span>
        </button>
      </div>
    </div>

    <div class="product-detail-layout">
      <!-- LEFT COLUMN: PRODUCT SHOWCASE -->
      <div>
        <div class="product-detail__image" style="
          background: var(--grey-5);
          display:flex; align-items:center; justify-content:center;
          height:260px; padding:24px; position:relative;">
          <div id="product-main-visual" style="width:220px; height:220px; display:flex; align-items:center; justify-content:center;">
            ${renderProductVisual(product)}
          </div>
          ${discount > 0 ? `
            <div style="
              position:absolute; top:16px; left:16px;
              background:var(--error); color:white;
              padding:4px 10px; border-radius:20px;
              font-size:13px; font-weight:700;">-${discount}%</div>
          ` : ''}
          ${outOfStock ? `
            <div style="
              position:absolute; top:16px; right:16px;
              background:var(--dark); color:white;
              padding:4px 10px; border-radius:20px;
              font-size:13px; font-weight:700;">Out of Stock</div>
          ` : product.badge ? `
            <div style="
              position:absolute; top:16px; right:16px;
              background:var(--primary); color:white;
              padding:4px 10px; border-radius:20px;
              font-size:13px; font-weight:700;">${escapeHtml(product.badge)}</div>
          ` : ''}
        </div>

        ${gallery.length > 1 ? `
          <div id="product-thumbs" style="display:flex; gap:10px; overflow-x:auto; padding:12px 16px 0;">
            ${gallery.map((url, idx) => `
              <button type="button" onclick="selectGalleryImage('${escapeHtml(url)}', this)"
                style="width:58px; height:58px; border-radius:12px; background:var(--grey-5); padding:6px; flex-shrink:0; border:2px solid ${idx === 0 ? 'var(--primary)' : 'transparent'};">
                <img src="${escapeHtml(url)}" alt="" style="width:100%; height:100%; object-fit:contain;">
              </button>
            `).join('')}
          </div>
        ` : ''}

        <div style="display:grid; grid-template-columns:repeat(3,1fr); gap:8px; margin-top:12px; padding:0 16px;">
          <div style="padding:10px; background:var(--grey-5); border-radius:var(--radius-md); text-align:center; font-size:12px;">
            <strong style="color:var(--dark); display:block;">100% Genuine</strong>
            <span style="color:var(--grey-2);">Official Warranty</span>
          </div>
          <div style="padding:10px; background:var(--grey-5); border-radius:var(--radius-md); text-align:center; font-size:12px;">
            <strong style="color:var(--dark); display:block;">Fast Delivery</strong>
            <span style="color:var(--grey-2);">Free &gt; ₵1,000</span>
          </div>
          <div style="padding:10px; background:var(--grey-5); border-radius:var(--radius-md); text-align:center; font-size:12px;">
            <strong style="color:var(--dark); display:block;">14-Day Return</strong>
            <span style="color:var(--grey-2);">Osu Service Hub</span>
          </div>
        </div>
      </div>

      <!-- RIGHT COLUMN: PRODUCT BUYING PANEL -->
      <div>
        <div style="padding:20px 16px 0;">
          <div style="font-size:12px; font-weight:700; color:var(--primary); text-transform:uppercase; letter-spacing:0.05em;">${escapeHtml(product.brand || product.category)}</div>
          <div style="font-size:24px; font-weight:800; color:var(--dark); line-height:1.25; margin-top:2px;">${escapeHtml(product.name)}</div>
          <div style="display:flex; align-items:center; gap:8px; margin-top:8px; flex-wrap:wrap;">
            <span style="display:flex; align-items:center; gap:4px; font-size:14px; color:var(--grey-1);">
              ${renderStars(product.rating)}
              <strong style="color:var(--dark);">${product.rating}</strong>
              <span>(${product.reviews} reviews)</span>
            </span>
            <span style="color:var(--grey-4);">•</span>
            <span style="font-size:13px; color:${outOfStock || product.stock <= 5 ? 'var(--error)' : 'var(--success)'}; font-weight:600;">
              ${outOfStock ? 'Out of Stock' : product.stock <= 5 ? `Only ${product.stock} left!` : `${product.stock} in stock`}
            </span>
          </div>

          <!-- Price -->
          <div style="display:flex; align-items:center; gap:12px; margin-top:12px;">
            <span style="font-size:30px; font-weight:800; color:var(--primary);">${formatPrice(product.price)}</span>
            ${product.oldPrice ? `<span style="font-size:16px; color:var(--grey-3); text-decoration:line-through;">${formatPrice(product.oldPrice)}</span>` : ''}
          </div>

          <!-- Description -->
          <div style="margin-top:14px; font-size:14px; color:var(--grey-1); line-height:1.7;" id="desc-short">
            ${escapeHtml(product.description.substring(0, 140))}${product.description.length > 140 ? '... <span style="color:var(--primary); cursor:pointer; font-weight:600;" onclick="toggleDescription()">Read more</span>' : ''}
          </div>
          <div style="margin-top:14px; font-size:14px; color:var(--grey-1); line-height:1.7; display:none;" id="desc-full">
            ${escapeHtml(product.description)}
            <span style="color:var(--primary); cursor:pointer; font-weight:600;" onclick="toggleDescription()"> Show less</span>
          </div>
        </div>

        <div class="divider"></div>

        <!-- COLORS -->
        ${product.colors && product.colors.length > 1 ? `
          <div style="padding:8px 16px 16px;">
            <div style="font-size:15px; font-weight:700; color:var(--dark); margin-bottom:10px;">
              Color: <span id="selected-color-label" style="color:var(--primary);">${escapeHtml(selectedColor)}</span>
            </div>
            <div style="display:flex; gap:8px; flex-wrap:wrap;" id="color-options">
              ${product.colors.map(c => `
                <button class="chip ${c === selectedColor ? 'active' : ''}" onclick="selectColor('${escapeHtml(c)}', this)">${escapeHtml(c)}</button>
              `).join('')}
            </div>
          </div>
        ` : ''}

        <!-- QUANTITY -->
        <div style="padding:8px 16px 16px; display:flex; align-items:center; justify-content:space-between;">
          <div style="font-size:15px; font-weight:700; color:var(--dark);">Quantity</div>
          <div class="qty-control">
            <button class="qty-btn qty-minus" onclick="changeQty(-1)" ${outOfStock ? 'disabled' : ''}>−</button>
            <span class="qty-value" id="product-qty">${selectedQty}</span>
            <button class="qty-btn qty-plus" onclick="changeQty(1)" ${outOfStock ? 'disabled' : ''}>+</button>
          </div>
        </div>

        <!-- DESKTOP INLINE CTA -->
        <div class="product-desktop-cta" style="display:none; padding:12px 16px 16px;">
          <div style="display:flex; gap:10px; align-items:center;">
            <button class="btn btn-primary btn-lg" style="flex:2;" onclick="handleAddToCart()" ${outOfStock ? 'disabled' : ''}>
              ${outOfStock ? 'Out of Stock' : `Add to Cart — ${formatPrice(product.price * Math.max(selectedQty, 1))}`}
            </button>
            <button class="btn btn-outline btn-lg" onclick="handleWishlistFromDetail()">Save</button>
            <button class="btn ${inCompare ? 'btn-dark' : 'btn-ghost'} btn-lg" id="compare-btn-desktop" onclick="handleCompareToggle(${product.id})">
              ${inCompare ? 'Compared' : 'Compare'}
            </button>
          </div>
        </div>

        <!-- COMPARE TOGGLE (Mobile) -->
        <div class="product-mobile-cta" style="padding:12px 16px; display:flex; align-items:center; justify-content:space-between;">
          <div>
            <div style="font-size:15px; font-weight:600; color:var(--dark);">Compare Specs</div>
            <div style="font-size:13px; color:var(--grey-2);">Compare side-by-side with other devices</div>
          </div>
          <button class="btn btn-sm ${inCompare ? 'btn-dark' : 'btn-outline'}" id="compare-btn"
            onclick="handleCompareToggle(${product.id})">
            ${inCompare ? 'Added' : '+ Compare'}
          </button>
        </div>
      </div>
    </div>

    <div class="divider-thick"></div>

    <!-- SPECS & REVIEWS -->
    <div style="padding:16px var(--gutter);">
      <div style="font-size:18px; font-weight:700; color:var(--dark); margin-bottom:12px;">Specifications</div>
      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:8px 24px;">
        ${Object.entries(product.specs || {}).map(([key, val]) => `
          <div style="display:flex; align-items:center; justify-content:space-between; padding:10px 0; border-bottom: 1px solid var(--grey-5);">
            <span style="font-size:14px; color:var(--grey-2);">${escapeHtml(key)}</span>
            <span style="font-size:14px; font-weight:600; color:var(--dark); text-align:right;">${escapeHtml(val)}</span>
          </div>
        `).join('')}
      </div>
    </div>

    <div class="divider-thick"></div>

    <!-- REVIEWS -->
    <div style="padding:16px var(--gutter);">
      <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:16px;">
        <div style="font-size:18px; font-weight:700; color:var(--dark);">Customer Reviews</div>
        <div style="text-align:right;">
          <div style="font-size:28px; font-weight:800; color:var(--dark);">${product.rating}</div>
          <div>${renderStars(product.rating)}</div>
          <div style="font-size:12px; color:var(--grey-2);">${product.reviews} reviews</div>
        </div>
      </div>

      ${renderRatingBars(product.rating)}

      <div style="margin-top:16px; padding:14px; background:var(--grey-5); border-radius:var(--radius-lg);">
        <div style="font-size:14px; font-weight:700; color:var(--dark); margin-bottom:8px;">Write a Review</div>
        <div style="display:flex; gap:6px; margin-bottom:10px;" id="review-star-picker">
          ${[1, 2, 3, 4, 5].map(s => `
            <button type="button" onclick="setReviewStars(${s})" style="font-size:20px; color:${s <= reviewRating ? 'var(--primary)' : 'var(--grey-3)'};">★</button>
          `).join('')}
        </div>
        ${!Store.isLoggedIn() ? `<input class="input" id="review-name" type="text" placeholder="Your name" style="margin-bottom:8px;">` : ''}
        <textarea class="input" id="review-text" rows="2" placeholder="Share your experience with this device..." style="resize:vertical; margin-bottom:8px;"></textarea>
        <button class="btn btn-primary btn-sm" onclick="submitProductReview(${product.id})">Post Review</button>
      </div>

      <div style="margin-top:16px; display:grid; grid-template-columns:repeat(auto-fit, minmax(260px, 1fr)); gap:12px;">
        ${reviews.map(r => `
          <div style="padding:16px; background:var(--grey-5); border-radius:var(--radius-lg);">
            <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:8px;">
              <div style="display:flex; align-items:center; gap:8px;">
                <div style="
                  width:36px; height:36px; border-radius:50%;
                  background:var(--primary); color:white;
                  display:flex; align-items:center; justify-content:center;
                  font-weight:700; font-size:14px;">${escapeHtml((r.user || 'U')[0])}</div>
                <div>
                  <div style="font-size:14px; font-weight:600; color:var(--dark);">${escapeHtml(r.user)}</div>
                  <div style="font-size:12px; color:var(--grey-2);">${escapeHtml(r.date)}</div>
                </div>
              </div>
              <div style="display:flex; gap:2px; color:#f5a623;">
                ${Array(r.rating).fill('<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>').join('')}
              </div>
            </div>
            <p style="font-size:13px; color:var(--grey-1); line-height:1.6;">${escapeHtml(r.text)}</p>
          </div>
        `).join('')}
      </div>
    </div>

    ${related.length ? `
      <div class="divider-thick"></div>
      <div class="section-header">
        <span class="section-title">You May Also Like</span>
      </div>
      <div class="scroll-row" style="padding:0 var(--gutter) 16px;">
        ${related.map(p => `<div style="width: clamp(148px, 42vw, 185px);">${renderProductCard(p)}</div>`).join('')}
      </div>
    ` : ''}

    <div class="product-mobile-cta" style="height:100px;"></div>

    <!-- STICKY BOTTOM CTA (Mobile) -->
    <div class="product-mobile-cta" style="
      position:fixed; bottom:var(--bottom-nav-height);
      left:50%; transform:translateX(-50%);
      width:100%; max-width:var(--max-width);
      background:var(--white); padding:12px 16px;
      border-top:1px solid var(--grey-5);
      display:flex; gap:12px; z-index:80;">
      <div style="text-align:left;">
        <div style="font-size:11px; color:var(--grey-2);">Total Price</div>
        <div id="total-price" style="font-size:18px; font-weight:800; color:var(--primary);">${formatPrice(product.price * Math.max(selectedQty, 1))}</div>
      </div>
      <button class="btn btn-outline" style="flex:1; display:flex; align-items:center; justify-content:center; gap:6px;" onclick="handleWishlistFromDetail()">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
        Save
      </button>
      <button class="btn btn-primary" style="flex:2; display:flex; align-items:center; justify-content:center; gap:6px;" onclick="handleAddToCart()" ${outOfStock ? 'disabled' : ''}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
        ${outOfStock ? 'Out of Stock' : 'Add to Cart'}
      </button>
    </div>
  `;

  Store.updateAllBadges();
}

function setReviewStars(stars) {
  reviewRating = stars;
  const picker = document.getElementById('review-star-picker');
  if (!picker) return;
  picker.querySelectorAll('button').forEach((btn, idx) => {
    btn.style.color = idx < stars ? 'var(--primary)' : 'var(--grey-3)';
  });
}

async function submitProductReview(productId) {
  const text = document.getElementById('review-text')?.value?.trim();
  const userName = document.getElementById('review-name')?.value?.trim();
  if (!text || text.length < 3) {
    Toast.show('Please enter at least 3 characters for your review', 'error');
    return;
  }
  try {
    const { product } = await Api.submitReview(productId, { rating: reviewRating, text, userName });
    const idx = PRODUCTS.findIndex(p => p.id === product.id);
    if (idx > -1) PRODUCTS[idx] = product;
    Toast.show('Review posted! Thank you.', 'success');
    drawProductDetail(product);
  } catch (err) {
    Toast.show(err.message, 'error');
  }
}

function toggleDescription() {
  const short = document.getElementById('desc-short');
  const full = document.getElementById('desc-full');
  if (!short || !full) return;
  if (short.style.display !== 'none') {
    short.style.display = 'none';
    full.style.display = 'block';
  } else {
    short.style.display = 'block';
    full.style.display = 'none';
  }
}

function selectGalleryImage(url, btn) {
  const main = document.getElementById('product-main-visual');
  if (main) {
    main.innerHTML = `<img src="${escapeHtml(url)}" alt="Product view" style="width:100%; height:100%; object-fit:contain;">`;
  }
  document.querySelectorAll('#product-thumbs button').forEach(b => {
    b.style.borderColor = 'transparent';
  });
  if (btn) btn.style.borderColor = 'var(--primary)';
}

function selectColor(color, btn) {
  selectedColor = color;
  document.getElementById('selected-color-label').textContent = color;
  document.querySelectorAll('#color-options .chip').forEach(c => c.classList.remove('active'));
  btn.classList.add('active');
}

function changeQty(delta) {
  const product = getProductById(currentProductId);
  if (!product || product.stock <= 0) return;
  selectedQty = Math.max(1, Math.min(selectedQty + delta, product.stock));
  document.getElementById('product-qty').textContent = selectedQty;
  const tp = document.getElementById('total-price');
  if (tp) tp.textContent = formatPrice(product.price * selectedQty);
  const deskBtn = document.querySelector('.product-desktop-cta .btn-primary');
  if (deskBtn) deskBtn.textContent = `Add to Cart — ${formatPrice(product.price * selectedQty)}`;
}

function handleAddToCart() {
  if (selectedQty <= 0) return;
  if (Store.addToCart(currentProductId, selectedQty, selectedColor)) {
    Toast.show('Added to cart!', 'cart');
  }
}

function handleWishlistFromDetail() {
  const btn = document.getElementById('detail-wishlist-btn');
  handleWishlistToggle(currentProductId, btn);
}

function handleCompareToggle(productId) {
  const result = Store.toggleCompare(productId);
  const btn = document.getElementById('compare-btn');
  const dbtn = document.getElementById('compare-btn-desktop');
  if (result === null) return;
  if (result) {
    if (btn) { btn.textContent = 'Added'; btn.className = 'btn btn-sm btn-dark'; }
    if (dbtn) { dbtn.textContent = 'Compared'; dbtn.className = 'btn btn-dark btn-lg'; }
    Toast.show('Added to compare', 'info');
  } else {
    if (btn) { btn.textContent = '+ Compare'; btn.className = 'btn btn-sm btn-outline'; }
    if (dbtn) { dbtn.textContent = 'Compare'; dbtn.className = 'btn btn-ghost btn-lg'; }
    Toast.show('Removed from compare', 'info');
  }
}

function renderRatingBars() {
  const distributions = [5, 4, 3, 2, 1].map(stars => {
    const pct = stars === 5 ? 60 : stars === 4 ? 25 : stars === 3 ? 10 : stars === 2 ? 3 : 2;
    return { stars, pct };
  });

  return `
    <div style="display:flex; flex-direction:column; gap:8px;">
      ${distributions.map(({ stars, pct }) => `
        <div style="display:flex; align-items:center; gap:8px;">
          <span style="font-size:12px; color:var(--grey-2); width:20px; text-align:right;">${stars}</span>
          <span style="color:#f5a623; display:flex;"><svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg></span>
          <div class="progress-bar" style="flex:1;">
            <div class="progress-fill" style="width:${pct}%;"></div>
          </div>
          <span style="font-size:12px; color:var(--grey-2); width:28px;">${pct}%</span>
        </div>
      `).join('')}
    </div>
  `;
}

Router.register('product', renderProductPage);
