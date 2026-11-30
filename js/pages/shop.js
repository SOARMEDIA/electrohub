// ===========================
// SHOP / LISTING PAGE
// ===========================

let shopCategory = 'all';
let shopSort = 'popular';
let shopFilters = {
  minPrice: 0,
  maxPrice: 20000,
  inStockOnly: false,
  brands: [],
  ratings: [],
  categories: [],
};

function renderShopPage(data = {}) {
  if (data.category) shopCategory = data.category;
  if (data.brand) {
    shopFilters.brands = [data.brand];
    if (typeof filterState !== 'undefined') filterState.brands = [data.brand];
  } else if (data.category) {
    shopFilters.brands = [];
    if (typeof filterState !== 'undefined') filterState.brands = [];
  }

  const page = document.getElementById('page-shop');
  page.innerHTML = `
    <!-- HEADER -->
    <header class="top-header" style="gap:8px;">
      <div style="flex:1;">
        <div class="search-bar">
          <span class="search-icon"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg></span>
          <input type="text" id="shop-search" placeholder="Search products..."
            value="${escapeHtml(Store.getSearchQuery())}"
            oninput="handleShopSearch(this.value)">
          ${Store.getSearchQuery() ? `<span onclick="clearShopSearch()" style="cursor:pointer; color:var(--grey-3); font-size:18px;">&times;</span>` : ''}
        </div>
      </div>
      <button class="icon-btn" onclick="renderFilterSheet()" title="Filters" aria-label="Filters">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="4" y1="6" x2="20" y2="6"/><line x1="8" y1="12" x2="16" y2="12"/><line x1="11" y1="18" x2="13" y2="18"/></svg>
      </button>
      <button class="icon-btn" onclick="Router.navigate('cart')" aria-label="Cart">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
        <span class="count-badge cart-count" style="display:none">0</span>
      </button>
    </header>

    <!-- CATEGORY TABS -->
    <div class="category-tabs" id="category-tabs">
      ${CATEGORIES.map(cat => `
        <button class="chip ${shopCategory === cat.id ? 'active' : ''}" data-cat="${cat.id}"
          onclick="filterByCategory('${cat.id}')">
          ${cat.icon} ${cat.label}
        </button>
      `).join('')}
    </div>

    <!-- FILTER / SORT BAR -->
    <div id="sort-chips" style="display:flex; gap:8px; padding:0 var(--gutter) 12px; overflow-x:auto;">
      ${[
        { id: 'popular', label: 'Popular' },
        { id: 'price_asc', label: 'Price: Low–High' },
        { id: 'price_desc', label: 'Price: High–Low' },
        { id: 'rating', label: 'Top Rated' },
        { id: 'newest', label: 'Newest' },
      ].map(s => `
        <button class="chip ${shopSort === s.id ? 'active' : ''}" data-sort="${s.id}" onclick="setSortFilter('${s.id}')">${s.label}</button>
      `).join('')}
    </div>

    <!-- RESULTS COUNT -->
    <div id="results-count" style="padding:0 var(--gutter) 10px; font-size:13px; color:var(--grey-2);"></div>

    <!-- PRODUCTS GRID -->
    <div class="products-grid" id="shop-grid"></div>
    <div id="shop-empty"></div>

    <!-- COMPARE BAR -->
    <div id="compare-bar" class="compare-bar" style="
      display:none;
      position:fixed; bottom:calc(var(--bottom-nav-height));
      left:50%; transform:translateX(-50%);
      width:100%; max-width:var(--max-width);
      background:var(--dark); color:white;
      padding:12px 16px; align-items:center;
      justify-content:space-between; z-index:80;">
      <span id="compare-count-text" style="font-size:14px; font-weight:600;"></span>
      <div style="display:flex; gap:8px;">
        <button class="btn btn-sm btn-ghost" onclick="Store.clearCompare(); renderShopGrid();">Clear</button>
        <button class="btn btn-sm btn-primary" onclick="Router.navigate('compare')">Compare →</button>
      </div>
    </div>

    <div style="height:24px;"></div>
  `;

  Store.updateAllBadges();
  renderShopGrid();
}

function getShopProducts() {
  const query = Store.getSearchQuery();
  let products = query ? searchProducts(query) : [...PRODUCTS];

  if (shopFilters.categories && shopFilters.categories.length > 0) {
    products = products.filter(p => shopFilters.categories.includes(p.category));
  } else if (shopCategory !== 'all') {
    products = products.filter(p => p.category === shopCategory);
  }

  if (shopFilters.inStockOnly) {
    products = products.filter(p => p.stock > 0);
  }

  if (shopFilters.brands && shopFilters.brands.length > 0) {
    const allowed = shopFilters.brands.map(b => b.toLowerCase());
    products = products.filter(p => allowed.includes((p.brand || '').toLowerCase()));
  }

  if (shopFilters.ratings && shopFilters.ratings.length > 0) {
    const minRating = Math.min(...shopFilters.ratings);
    products = products.filter(p => p.rating >= minRating);
  }

  products = products.filter(p => p.price >= shopFilters.minPrice && p.price <= shopFilters.maxPrice);

  switch (shopSort) {
    case 'price_asc':
      products.sort((a, b) => a.price - b.price);
      break;
    case 'price_desc':
      products.sort((a, b) => b.price - a.price);
      break;
    case 'rating':
      products.sort((a, b) => b.rating - a.rating);
      break;
    case 'newest':
      products.sort((a, b) => (b.badge === 'New' ? 1 : 0) - (a.badge === 'New' ? 1 : 0) || b.id - a.id);
      break;
    default:
      products.sort((a, b) => b.reviews - a.reviews);
      break;
  }

  return products;
}

function renderShopGrid() {
  const products = getShopProducts();
  const grid = document.getElementById('shop-grid');
  const empty = document.getElementById('shop-empty');
  const count = document.getElementById('results-count');

  if (count) count.textContent = `${products.length} product${products.length !== 1 ? 's' : ''} found`;
  if (!grid || !empty) return;

  if (products.length === 0) {
    grid.innerHTML = '';
    empty.innerHTML = `
      <div class="empty-state">
        <div class="empty-state__icon"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--grey-3)" stroke-width="1.5"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg></div>
        <div class="empty-state__title">No Products Found</div>
        <div class="empty-state__text">Try clearing your search or adjusting filters</div>
        <button class="btn btn-outline" onclick="clearAllShopFilters()">Reset Filters</button>
      </div>
    `;
  } else {
    empty.innerHTML = '';
    grid.innerHTML = products.map(p => renderProductCard(p)).join('');
  }

  updateCompareBar();
}

function filterByCategory(cat) {
  shopCategory = cat;
  Store.setActiveCategory(cat);
  document.querySelectorAll('#category-tabs .chip').forEach(c => {
    c.classList.toggle('active', c.dataset.cat === cat);
  });
  renderShopGrid();
}

function setSortFilter(sort) {
  shopSort = sort;
  document.querySelectorAll('#sort-chips .chip').forEach(c => {
    c.classList.toggle('active', c.dataset.sort === sort);
  });
  renderShopGrid();
}

const handleShopSearch = debounce((query) => {
  Store.setSearchQuery(query);
  if (query.trim().length >= 2) Store.addRecentSearch(query.trim());
  renderShopGrid();
}, 250);

function clearShopSearch() {
  Store.setSearchQuery('');
  const inp = document.getElementById('shop-search');
  if (inp) inp.value = '';
  renderShopGrid();
}

function clearAllShopFilters() {
  Store.setSearchQuery('');
  shopCategory = 'all';
  Store.setActiveCategory('all');
  shopFilters = { minPrice: 0, maxPrice: 20000, inStockOnly: false, brands: [], ratings: [], categories: [] };
  if (typeof resetFilterStateOnly === 'function') resetFilterStateOnly();
  renderShopPage();
}

function updateCompareBar() {
  const compareList = Store.getCompareList();
  const bar = document.getElementById('compare-bar');
  const text = document.getElementById('compare-count-text');
  if (!bar || !text) return;

  if (compareList.length > 0) {
    bar.style.display = 'flex';
    text.textContent = `${compareList.length} item${compareList.length > 1 ? 's' : ''} to compare`;
  } else {
    bar.style.display = 'none';
  }
}

Router.register('shop', renderShopPage);

// ===========================
// SEARCH PAGE
// ===========================

function renderSearchPage() {
  const trendingSearches = ['MacBook Pro', 'iPhone 15', 'Samsung Galaxy', 'iPad Pro', 'Anker 65W'];

  document.getElementById('page-search').innerHTML = `
    <div style="display:flex; align-items:center; gap:12px; padding:16px; position:sticky; top:0; background:var(--white); z-index:50; border-bottom:1px solid var(--grey-5);">
      <button class="back-btn" onclick="Router.back('home')">←</button>
      <div class="search-bar" style="flex:1;">
        <span class="search-icon"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg></span>
        <input type="text" id="main-search-input" placeholder="Search phones, laptops, brands..."
          autofocus oninput="handleMainSearch(this.value)" value="${escapeHtml(Store.getSearchQuery())}">
        <span id="clear-search-btn" onclick="clearMainSearch()"
          style="cursor:pointer; color:var(--grey-3); font-size:18px; display:${Store.getSearchQuery() ? 'block' : 'none'};">&times;</span>
      </div>
    </div>

    <div id="search-results-area">
      ${renderSearchSuggestions(Store.getRecentSearches(), trendingSearches)}
    </div>
  `;

  const inp = document.getElementById('main-search-input');
  if (inp) inp.focus();

  if (Store.getSearchQuery()) {
    handleMainSearch(Store.getSearchQuery());
  }
}

function renderSearchSuggestions(recent, trending) {
  return `
    <div style="padding: 16px;">
      ${recent.length ? `
        <div style="font-size:15px; font-weight:700; color:var(--dark); margin-bottom:12px;">Recent Searches</div>
        <div style="display:flex; flex-wrap:wrap; gap:8px; margin-bottom:24px;">
          ${recent.map(s => `
            <span class="chip" style="gap:6px;">
              <span onclick="quickSearch('${escapeHtml(s)}')">${escapeHtml(s)}</span>
              <span onclick="deleteRecentSearch('${escapeHtml(s)}')" style="opacity:0.6; font-weight:700;">&times;</span>
            </span>
          `).join('')}
        </div>
      ` : ''}

      <div style="font-size:15px; font-weight:700; color:var(--dark); margin-bottom:12px;">Trending</div>
      <div style="display:flex; flex-direction:column; gap:12px;">
        ${trending.map((s, i) => `
          <div style="display:flex; align-items:center; gap:12px; cursor:pointer; padding:4px 0;" onclick="quickSearch('${escapeHtml(s)}')">
            <span style="font-size:14px; font-weight:700; color:var(--grey-3); width:20px; text-align:center;">${i + 1}</span>
            <span style="font-size:15px; color:var(--dark);">${escapeHtml(s)}</span>
            <span style="margin-left:auto; color:var(--grey-3); font-size:18px;">↗</span>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function deleteRecentSearch(term) {
  Store.removeRecentSearch(term);
  renderSearchPage();
}

const handleMainSearch = debounce((query) => {
  Store.setSearchQuery(query);
  const area = document.getElementById('search-results-area');
  const clearBtn = document.getElementById('clear-search-btn');
  if (!area) return;
  if (clearBtn) clearBtn.style.display = query ? 'block' : 'none';

  if (!query.trim()) {
    area.innerHTML = renderSearchSuggestions(
      Store.getRecentSearches(),
      ['MacBook Pro', 'iPhone 15', 'Samsung Galaxy', 'iPad Pro', 'Anker 65W']
    );
    return;
  }

  Store.addRecentSearch(query.trim());
  const results = searchProducts(query);
  if (results.length === 0) {
    area.innerHTML = `
      <div class="empty-state">
        <div class="empty-state__icon"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--grey-3)" stroke-width="1.5"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg></div>
        <div class="empty-state__title">No results for "${escapeHtml(query)}"</div>
        <div class="empty-state__text">Try a different keyword or browse categories</div>
      </div>`;
    return;
  }

  area.innerHTML = `
    <div style="padding:12px 16px 4px; font-size:13px; color:var(--grey-2);">${results.length} result${results.length !== 1 ? 's' : ''}</div>
    <div class="products-grid">${results.map(p => renderProductCard(p)).join('')}</div>
    <div style="height:16px;"></div>
  `;
}, 250);

function quickSearch(term) {
  const inp = document.getElementById('main-search-input');
  if (inp) inp.value = term;
  handleMainSearch(term);
}

function clearMainSearch() {
  Store.setSearchQuery('');
  const inp = document.getElementById('main-search-input');
  if (inp) { inp.value = ''; inp.focus(); }
  handleMainSearch('');
}

Router.register('search', renderSearchPage);
