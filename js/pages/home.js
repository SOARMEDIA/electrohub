// ===========================
// HOME PAGE
// ===========================

let bannerInterval = null;
let currentBannerIndex = 0;

const HERO_BANNERS = [
  {
    tag: 'HOT DEALS',
    title: 'Latest Phones & Laptops',
    subtitle: 'Genuine Apple, Samsung, HP & Dell deals across Ghana',
    action: 'phones',
    image: '/assets/products/iphone-15-pro-max.svg',
  },
  {
    tag: 'HOME APPLIANCES',
    title: '4K TVs, Fridges & ACs',
    subtitle: 'LG, Samsung, Nasco & Bruhm with official warranty',
    action: 'tvs',
    image: '/assets/products/lg-65-oled-tv.svg',
  },
  {
    tag: 'PRO WORKSTATIONS',
    title: 'MacBook Pro & ThinkPad',
    subtitle: 'Power your work with free delivery over ₵1,000',
    action: 'laptops',
    image: '/assets/products/macbook-pro-14.svg',
  },
];

const HOME_BRANDS = ['Apple', 'Samsung', 'LG', 'HP', 'Dell', 'Lenovo', 'Tecno', 'Xiaomi', 'Nasco', 'Bruhm'];

function getActiveBanners() {
  const live = Store.getStorefrontConfig?.()?.banners;
  return Array.isArray(live) && live.length ? live : HERO_BANNERS;
}

function renderHomePage() {
  const featured = getFeaturedProducts();
  const flashDeals = PRODUCTS.filter(p => p.oldPrice && p.oldPrice > p.price);
  const appliances = PRODUCTS.filter(p => ['tvs', 'fridges', 'ac'].includes(p.category));
  const popular = [...PRODUCTS].sort((a, b) => b.reviews - a.reviews).slice(0, 8);
  const dealProduct = getProductById(5) || featured[0] || PRODUCTS[0];
  const user = Store.getUser();
  const banners = getActiveBanners();
  const settings = Store.getStorefrontConfig?.()?.settings || {};
  if (currentBannerIndex >= banners.length) currentBannerIndex = 0;

  const html = `
    <!-- ANNOUNCEMENT STRIP -->
    <div style="background:var(--primary); color:white; text-align:center; padding:6px 12px; font-size:12px; font-weight:600; letter-spacing:0.01em;">
      ${escapeHtml(settings.announcement || 'Nationwide Delivery in Ghana · Free Shipping Over ₵1,000 · Pay via MoMo, Card or Cash')}
    </div>

    <!-- TOP HEADER (Mobile) -->
    <header class="top-header">
      <div class="top-header__logo">
        <div class="top-header__logo-icon">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="white" stroke="none"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
        </div>
        <span class="top-header__logo-text">Electro<span>Hub</span></span>
      </div>
      <div class="top-header__actions">
        <button class="icon-btn" onclick="Router.navigate('search')" aria-label="Search">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        </button>
        <button class="icon-btn" onclick="Router.navigate('wishlist')" aria-label="Wishlist">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
          <span class="count-badge wish-count" style="display:none">0</span>
        </button>
        <button class="icon-btn" onclick="Router.navigate('cart')" aria-label="Cart">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
          <span class="count-badge cart-count" style="display:none">0</span>
        </button>
      </div>
    </header>

    <!-- GREETING -->
    <div style="padding: 16px var(--gutter) 0; font-size: 14px; color: var(--grey-2);">
      Good ${getGreeting()}, ${user ? escapeHtml(user.firstName) : 'Guest'}
      <div style="font-size: 20px; font-weight: 700; color: var(--dark); margin-top: 2px;">
        Phones, Laptops &amp; Home Appliances
      </div>
    </div>

    <!-- HERO BANNER CAROUSEL -->
    <div style="padding: 16px var(--gutter) 0;">
      <div class="hero-carousel" id="hero-carousel">
        ${renderHeroBannerSlide(currentBannerIndex)}
      </div>
    </div>
    <div style="display:flex; align-items:center; justify-content:center; gap:12px; padding:8px 0;">
      <button onclick="setHeroBanner((currentBannerIndex - 1 + getActiveBanners().length) % getActiveBanners().length)"
        aria-label="Previous banner"
        style="width:26px; height:26px; border-radius:50%; background:var(--grey-5); color:var(--dark); font-weight:700; display:flex; align-items:center; justify-content:center;">‹</button>
      <div class="banner-dots" id="banner-dots" style="padding:0;">
        ${banners.map((_, i) => `<div class="dot ${i === currentBannerIndex ? 'active' : ''}" style="cursor:pointer;" onclick="setHeroBanner(${i})"></div>`).join('')}
      </div>
      <button onclick="setHeroBanner(currentBannerIndex + 1)"
        aria-label="Next banner"
        style="width:26px; height:26px; border-radius:50%; background:var(--grey-5); color:var(--dark); font-weight:700; display:flex; align-items:center; justify-content:center;">›</button>
    </div>

    <!-- CATEGORIES -->
    <div class="section-header">
      <span class="section-title">Shop by Category</span>
      <span class="section-link" style="cursor:pointer;" onclick="handleCategoryClick('all')">See All</span>
    </div>
    <div class="category-icons" style="padding: 0 var(--gutter) 8px;">
      ${CATEGORIES.map(cat => {
        const catCount = cat.id === 'all' ? PRODUCTS.length : PRODUCTS.filter(p => p.category === cat.id).length;
        const active = Store.getActiveCategory() === cat.id;
        return `
          <div class="category-icon-item ${active ? 'active' : ''}"
            onclick="handleCategoryClick('${cat.id}')">
            <div class="category-icon-item__icon" style="color:${active ? 'white' : 'var(--dark)'};">${cat.icon}</div>
            <span class="category-icon-item__label">${cat.label} (${catCount})</span>
          </div>
        `;
      }).join('')}
    </div>

    <!-- TOP BRANDS -->
    <div style="padding: 8px var(--gutter) 0; display:flex; gap:8px; overflow-x:auto;">
      ${HOME_BRANDS.map(b => `
        <button class="chip" style="font-size:12px; padding:6px 14px;" onclick="handleBrandClick('${b}')">${b}</button>
      `).join('')}
    </div>

    <!-- PROMO STRIP -->
    <div class="promo-strip">
      <div class="promo-item">
        <div class="promo-item__icon">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
        </div>
        <div class="promo-item__text">
          <span class="label">Genuine</span>
          <span class="sublabel">100% authentic</span>
        </div>
      </div>
      <div class="promo-item">
        <div class="promo-item__icon">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>
        </div>
        <div class="promo-item__text">
          <span class="label">Free Delivery</span>
          <span class="sublabel">Orders over ₵1,000</span>
        </div>
      </div>
      <div class="promo-item">
        <div class="promo-item__icon">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-3.4"/></svg>
        </div>
        <div class="promo-item__text">
          <span class="label">Easy Returns</span>
          <span class="sublabel">14-day policy</span>
        </div>
      </div>
    </div>

    <!-- FEATURED PRODUCTS -->
    <div class="section-header">
      <span class="section-title">Featured Electronics</span>
      <span class="section-link" style="cursor:pointer;" onclick="handleCategoryClick('all')">View All</span>
    </div>
    <div class="scroll-row" style="padding: 0 var(--gutter) 8px;">
      ${featured.map(p => `<div style="width: clamp(148px, 42vw, 185px);">${renderProductCard(p)}</div>`).join('')}
    </div>

    <!-- HOME APPLIANCES SHOWCASE -->
    ${appliances.length ? `
      <div class="section-header">
        <span class="section-title">TVs, Fridges &amp; Air Conditioners</span>
        <span class="section-link" style="cursor:pointer;" onclick="handleCategoryClick('tvs')">Shop Appliances</span>
      </div>
      <div class="scroll-row" style="padding: 0 var(--gutter) 8px;">
        ${appliances.map(p => `<div style="width: clamp(148px, 42vw, 185px);">${renderProductCard(p)}</div>`).join('')}
      </div>
    ` : ''}

    <!-- DEAL OF THE DAY -->
    ${dealProduct ? `
      <div style="margin: 12px var(--gutter);">
        <div style="
          background: linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%);
          border-radius: var(--radius-xl);
          padding: 24px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          cursor: pointer;"
          onclick="Router.navigate('product', {id: ${dealProduct.id}})">
          <div>
            <div style="color: rgba(255,255,255,0.85); font-size: 12px; font-weight: 700; letter-spacing:0.06em;">DEAL OF THE DAY</div>
            <div style="color: white; font-size: 20px; font-weight: 800; margin: 4px 0;">${escapeHtml(dealProduct.name)}</div>
            <div style="color: rgba(255,255,255,0.92); font-size: 14px;">
              ${dealProduct.oldPrice ? `Save ${formatPrice(dealProduct.oldPrice - dealProduct.price)} today!` : `Only ${formatPrice(dealProduct.price)}`}
            </div>
            <div style="margin-top: 14px;">
              <span style="
                background: white;
                color: var(--primary);
                font-weight: 700;
                font-size: 13px;
                padding: 8px 18px;
                border-radius: 20px;">Shop Now →</span>
            </div>
          </div>
          <div style="width: 96px; height: 96px; flex-shrink: 0; background: rgba(255,255,255,0.14); border-radius: 18px; padding: 10px; display:flex; align-items:center; justify-content:center;">
            ${renderProductVisual(dealProduct)}
          </div>
        </div>
      </div>
    ` : ''}

    <!-- FLASH DEALS -->
    ${flashDeals.length ? `
      <div class="section-header">
        <span class="section-title">Price Drops &amp; Deals</span>
        <span class="section-link" style="cursor:pointer;" onclick="handleCategoryClick('all')">Explore</span>
      </div>
      <div class="scroll-row" style="padding: 0 var(--gutter) 8px;">
        ${flashDeals.map(p => `<div style="width: clamp(148px, 42vw, 185px);">${renderProductCard(p)}</div>`).join('')}
      </div>
    ` : ''}

    <!-- POPULAR PICKS -->
    <div class="section-header">
      <span class="section-title">Popular Picks</span>
      <span class="section-link" style="cursor:pointer;" onclick="handleCategoryClick('all')">View All</span>
    </div>
    <div class="products-grid">
      ${popular.map(p => renderProductCard(p)).join('')}
    </div>

    <div style="height: 20px;"></div>
  `;

  document.getElementById('page-home').innerHTML = html;
  Store.updateAllBadges();
  initBannerCarousel();
}

function renderHeroBannerSlide(index) {
  const banners = getActiveBanners();
  const banner = banners[index] || banners[0];
  return `
    <div class="hero-banner" style="cursor:pointer;" onclick="handleCategoryClick('${escapeHtml(banner.action || 'all')}')">
      <div class="hero-banner__content">
        <span class="hero-banner__tag">${escapeHtml(banner.tag)}</span>
        <div class="hero-banner__title">${escapeHtml(banner.title)}</div>
        <div class="hero-banner__subtitle">${escapeHtml(banner.subtitle)}</div>
        <button class="btn btn-primary btn-sm" style="width:fit-content;">Shop Now →</button>
      </div>
      <div class="hero-banner__visual">
        <img src="${escapeHtml(banner.image)}" alt="${escapeHtml(banner.title)}">
      </div>
    </div>
  `;
}

function setHeroBanner(index) {
  const banners = getActiveBanners();
  currentBannerIndex = index % banners.length;
  const carousel = document.getElementById('hero-carousel');
  if (carousel) carousel.innerHTML = renderHeroBannerSlide(currentBannerIndex);
  document.querySelectorAll('#banner-dots .dot').forEach((d, i) => {
    d.classList.toggle('active', i === currentBannerIndex);
  });
}

function initBannerCarousel() {
  if (bannerInterval) clearInterval(bannerInterval);
  bannerInterval = setInterval(() => {
    if (Store.getCurrentPage() !== 'home') return;
    setHeroBanner(currentBannerIndex + 1);
  }, 4500);
}

function handleCategoryClick(categoryId) {
  Store.setActiveCategory(categoryId);
  Router.navigate('shop', { category: categoryId });
}

function handleBrandClick(brand) {
  Store.setActiveCategory('all');
  Router.navigate('shop', { category: 'all', brand });
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}

Router.register('home', renderHomePage);
