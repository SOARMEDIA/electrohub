// ===========================
// FILTER BOTTOM SHEET
// ===========================

let filterState = {
  minPrice: 0,
  maxPrice: 20000,
  inStockOnly: false,
  brands: [],
  ratings: [],
  categories: [],
};

const BRANDS = ['Apple', 'Samsung', 'LG', 'Dell', 'HP', 'Lenovo', 'Google', 'Tecno', 'Xiaomi', 'Nasco', 'Bruhm', 'Anker', 'Logitech'];

function resetFilterStateOnly() {
  filterState = { minPrice: 0, maxPrice: 20000, inStockOnly: false, brands: [], ratings: [], categories: [] };
}

function renderFilterSheet() {
  let sheet = document.getElementById('filter-sheet');
  if (!sheet) {
    sheet = document.createElement('div');
    sheet.id = 'filter-sheet';
    sheet.className = 'bottom-sheet';
    document.querySelector('.app-container').appendChild(sheet);
  }

  sheet.innerHTML = `
    <div class="bottom-sheet__handle"></div>

    <div style="display:flex; align-items:center; justify-content:space-between; padding:0 16px 16px;">
      <span style="font-size:18px; font-weight:800; color:var(--dark);">Filters</span>
      <button style="font-size:13px; font-weight:600; color:var(--primary);" onclick="resetFilters()">Reset All</button>
    </div>

    <div style="overflow-y:auto; max-height:calc(85vh - 80px); padding-bottom:100px;">
      <!-- PRICE RANGE -->
      <div style="padding:16px;">
        <div style="font-size:15px; font-weight:700; color:var(--dark); margin-bottom:16px;">Price Range</div>
        <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:12px;">
          <span style="font-size:16px; font-weight:700; color:var(--primary);" id="price-min-label">₵${filterState.minPrice.toLocaleString()}</span>
          <span style="font-size:14px; color:var(--grey-2);">to</span>
          <span style="font-size:16px; font-weight:700; color:var(--primary);" id="price-max-label">₵${filterState.maxPrice.toLocaleString()}</span>
        </div>

        <div style="position:relative; height:40px; display:flex; align-items:center;">
          <div style="position:absolute; width:100%; height:4px; background:var(--grey-4); border-radius:2px;">
            <div id="price-track" style="position:absolute; height:100%; background:var(--primary); border-radius:2px; left:0%; right:0%;"></div>
          </div>
          <input type="range" id="price-min" min="0" max="20000" step="100"
            value="${filterState.minPrice}"
            style="position:absolute; width:100%; -webkit-appearance:none; background:transparent; pointer-events:none; z-index:2;"
            oninput="updatePriceRange('min', this.value)">
          <input type="range" id="price-max" min="0" max="20000" step="100"
            value="${filterState.maxPrice}"
            style="position:absolute; width:100%; -webkit-appearance:none; background:transparent; pointer-events:none; z-index:2;"
            oninput="updatePriceRange('max', this.value)">
        </div>

        <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:12px;">
          ${[
            { label: 'Under ₵1k', min: 0, max: 1000 },
            { label: '₵1k–₵5k', min: 1000, max: 5000 },
            { label: '₵5k–₵10k', min: 5000, max: 10000 },
            { label: 'Over ₵10k', min: 10000, max: 20000 },
          ].map(p => `
            <button class="chip ${filterState.minPrice === p.min && filterState.maxPrice === p.max ? 'active' : ''}" onclick="setPricePreset(${p.min}, ${p.max})">${p.label}</button>
          `).join('')}
        </div>
      </div>

      <div style="height:8px; background:var(--grey-5);"></div>

      <!-- IN STOCK TOGGLE -->
      <div style="padding:16px; display:flex; align-items:center; justify-content:space-between;">
        <div>
          <div style="font-size:15px; font-weight:700; color:var(--dark);">In Stock Only</div>
          <div style="font-size:13px; color:var(--grey-2); margin-top:2px;">Hide out-of-stock items</div>
        </div>
        <label style="position:relative; display:inline-flex; align-items:center; cursor:pointer;">
          <input type="checkbox" id="stock-toggle" ${filterState.inStockOnly ? 'checked' : ''}
            onchange="filterState.inStockOnly = this.checked"
            style="opacity:0; width:0; height:0;">
          <div id="toggle-track" style="
            width:48px; height:26px; border-radius:13px;
            background:${filterState.inStockOnly ? 'var(--primary)' : 'var(--grey-4)'};
            transition:background 0.2s; position:relative;">
            <div style="
              width:20px; height:20px; border-radius:50%; background:white;
              position:absolute; top:3px;
              left:${filterState.inStockOnly ? '25px' : '3px'};
              transition:left 0.2s;
              box-shadow:0 1px 4px rgba(0,0,0,0.2);" id="toggle-thumb"></div>
          </div>
        </label>
      </div>

      <div style="height:8px; background:var(--grey-5);"></div>

      <!-- CATEGORIES -->
      <div style="padding:16px;">
        <div style="font-size:15px; font-weight:700; color:var(--dark); margin-bottom:12px;">Category</div>
        <div style="display:flex; flex-direction:column; gap:8px;">
          ${CATEGORIES.filter(c => c.id !== 'all').map(cat => `
            <label style="display:flex; align-items:center; gap:12px; cursor:pointer; padding:4px 0;">
              <input type="checkbox" value="${cat.id}"
                ${filterState.categories.includes(cat.id) ? 'checked' : ''}
                onchange="toggleFilterArray('categories', '${cat.id}')"
                style="accent-color:var(--primary); width:18px; height:18px; cursor:pointer;">
              <span style="font-size:14px; color:var(--dark);">${cat.label}</span>
            </label>
          `).join('')}
        </div>
      </div>

      <div style="height:8px; background:var(--grey-5);"></div>

      <!-- RATINGS -->
      <div style="padding:16px;">
        <div style="font-size:15px; font-weight:700; color:var(--dark); margin-bottom:12px;">Minimum Rating</div>
        <div style="display:flex; gap:8px;">
          ${[4.5, 4.0, 3.5, 3.0].map(r => `
            <button class="chip ${filterState.ratings.includes(r) ? 'active' : ''}"
              onclick="toggleFilterArray('ratings', ${r}); this.classList.toggle('active')">
              ${r}+ ★
            </button>
          `).join('')}
        </div>
      </div>

      <div style="height:8px; background:var(--grey-5);"></div>

      <!-- BRANDS -->
      <div style="padding:16px;">
        <div style="font-size:15px; font-weight:700; color:var(--dark); margin-bottom:12px;">Brand</div>
        <div style="display:flex; flex-wrap:wrap; gap:8px;">
          ${BRANDS.map(brand => `
            <button class="chip ${filterState.brands.includes(brand) ? 'active' : ''}"
              onclick="toggleFilterArray('brands', '${brand}'); this.classList.toggle('active')">
              ${brand}
            </button>
          `).join('')}
        </div>
      </div>
    </div>

    <!-- STICKY APPLY -->
    <div style="
      position:sticky; bottom:0;
      background:var(--white); padding:16px;
      border-top:1px solid var(--grey-5);
      display:flex; gap:12px;">
      <button class="btn btn-ghost" style="flex:1;" onclick="hideBottomSheet('filter-sheet')">Cancel</button>
      <button class="btn btn-primary" style="flex:2;" onclick="applyFilters()">Apply Filters</button>
    </div>
  `;

  const toggle = sheet.querySelector('#stock-toggle');
  const track = sheet.querySelector('#toggle-track');
  const thumb = sheet.querySelector('#toggle-thumb');
  if (toggle && track && thumb) {
    toggle.addEventListener('change', () => {
      track.style.background = toggle.checked ? 'var(--primary)' : 'var(--grey-4)';
      thumb.style.left = toggle.checked ? '25px' : '3px';
    });
  }

  injectRangeStyles();
  showBottomSheet('filter-sheet');
  updatePriceTrack();
}

function injectRangeStyles() {
  if (document.getElementById('range-styles')) return;
  const style = document.createElement('style');
  style.id = 'range-styles';
  style.textContent = `
    input[type=range]::-webkit-slider-thumb {
      -webkit-appearance: none;
      width: 22px; height: 22px;
      border-radius: 50%;
      background: var(--primary);
      cursor: pointer;
      pointer-events: all;
      box-shadow: 0 2px 6px rgba(255,107,0,0.4);
      border: 3px solid white;
    }
    input[type=range]::-moz-range-thumb {
      width: 22px; height: 22px;
      border-radius: 50%;
      background: var(--primary);
      cursor: pointer;
      pointer-events: all;
      border: 3px solid white;
      box-shadow: 0 2px 6px rgba(255,107,0,0.4);
    }
  `;
  document.head.appendChild(style);
}

function updatePriceRange(type, value) {
  value = parseInt(value, 10);
  if (type === 'min') {
    if (value >= filterState.maxPrice) value = filterState.maxPrice - 100;
    filterState.minPrice = value;
    document.getElementById('price-min-label').textContent = '₵' + value.toLocaleString();
  } else {
    if (value <= filterState.minPrice) value = filterState.minPrice + 100;
    filterState.maxPrice = value;
    document.getElementById('price-max-label').textContent = '₵' + value.toLocaleString();
  }
  updatePriceTrack();
}

function updatePriceTrack() {
  const track = document.getElementById('price-track');
  if (!track) return;
  const max = 20000;
  const left = (filterState.minPrice / max) * 100;
  const right = 100 - (filterState.maxPrice / max) * 100;
  track.style.left = left + '%';
  track.style.right = right + '%';
}

function setPricePreset(min, max) {
  filterState.minPrice = min;
  filterState.maxPrice = max;
  const minEl = document.getElementById('price-min');
  const maxEl = document.getElementById('price-max');
  if (minEl) minEl.value = min;
  if (maxEl) maxEl.value = max;
  document.getElementById('price-min-label').textContent = '₵' + min.toLocaleString();
  document.getElementById('price-max-label').textContent = '₵' + max.toLocaleString();
  updatePriceTrack();
}

function toggleFilterArray(key, value) {
  const arr = filterState[key];
  const idx = arr.indexOf(value);
  if (idx > -1) arr.splice(idx, 1);
  else arr.push(value);
}

function resetFilters() {
  resetFilterStateOnly();
  renderFilterSheet();
}

function applyFilters() {
  hideBottomSheet('filter-sheet');
  shopFilters = {
    minPrice: filterState.minPrice,
    maxPrice: filterState.maxPrice,
    inStockOnly: filterState.inStockOnly,
    brands: [...filterState.brands],
    ratings: [...filterState.ratings],
    categories: [...filterState.categories],
  };
  if (typeof renderShopGrid === 'function') {
    renderShopGrid();
  }
  const count =
    filterState.brands.length +
    filterState.ratings.length +
    filterState.categories.length +
    (filterState.inStockOnly ? 1 : 0) +
    (filterState.minPrice > 0 || filterState.maxPrice < 20000 ? 1 : 0);
  if (count > 0) Toast.show(`${count} filter${count > 1 ? 's' : ''} applied`, 'success');
}
