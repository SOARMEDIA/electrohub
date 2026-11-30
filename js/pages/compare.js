// ===========================
// COMPARE PAGE
// ===========================

function renderComparePage() {
  const compareIds = Store.getCompareList();
  const products = compareIds.map(id => getProductById(id)).filter(Boolean);

  document.getElementById('page-compare').innerHTML = `
    <div class="page-header">
      <button class="back-btn" onclick="Router.back('shop')">←</button>
      <span class="page-header__title">Compare Products</span>
      ${products.length ? `<button style="color:var(--error); font-size:13px; font-weight:600;" onclick="clearCompare()">Clear</button>` : ''}
    </div>

    ${products.length < 2 ? `
      <div class="empty-state">
        <div class="empty-state__icon"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--grey-3)" stroke-width="1.5"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg></div>
        <div class="empty-state__title">Add items to compare</div>
        <div class="empty-state__text">Select at least 2 products to compare their features side by side</div>
        <button class="btn btn-primary" onclick="Router.navigate('shop')">Browse Products</button>
      </div>
    ` : `
      <div style="overflow-x:auto; padding-bottom:16px;">
        <table style="width:100%; border-collapse:collapse; min-width:${products.length * 150}px;">
          <thead>
            <tr style="background:var(--grey-5);">
              <td style="padding:12px; font-size:12px; color:var(--grey-2); font-weight:600; min-width:100px;">Feature</td>
              ${products.map(p => `
                <td style="padding:12px; text-align:center; min-width:150px;">
                  <div style="width:56px; height:56px; margin:0 auto;">${renderProductVisual(p)}</div>
                  <div style="font-size:13px; font-weight:700; color:var(--dark); margin-top:8px;">${escapeHtml(p.name)}</div>
                  <div style="font-size:14px; font-weight:800; color:var(--primary);">${formatPrice(p.price)}</div>
                  <button class="btn btn-primary btn-sm" style="margin-top:8px; width:100%;" onclick="addCompareToCart(${p.id})" ${p.stock <= 0 ? 'disabled' : ''}>
                    ${p.stock <= 0 ? 'Sold Out' : 'Add to Cart'}
                  </button>
                  <button style="font-size:11px; color:var(--error); margin-top:4px;" onclick="removeFromCompare(${p.id})">
                    Remove
                  </button>
                </td>
              `).join('')}
            </tr>
          </thead>

          <tbody>
            ${renderCompareRow('Brand', products.map(p => escapeHtml(p.brand || '—')))}
            ${renderCompareRow('Rating', products.map(p => `${p.rating} (${p.reviews})`))}
            ${renderCompareRow('Stock', products.map(p => p.stock > 0 ? `${p.stock} available` : 'Out of Stock'))}
            ${renderCompareRow('Category', products.map(p => escapeHtml(CATEGORIES.find(c => c.id === p.category)?.label || p.category)))}
            ${getCompareSpecRows(products)}
            ${renderCompareRow('Price', products.map(p => formatPrice(p.price)), true)}
          </tbody>
        </table>
      </div>
    `}
  `;
}

function renderCompareRow(label, values, isPrice = false) {
  return `
    <tr style="border-bottom:1px solid var(--grey-5);">
      <td style="padding:12px; font-size:13px; font-weight:600; color:var(--grey-1); background:var(--grey-5);">${escapeHtml(label)}</td>
      ${values.map(val => `
        <td style="padding:12px; text-align:center; font-size:13px; color:${isPrice ? 'var(--primary)' : 'var(--dark)'}; font-weight:${isPrice ? '700' : '400'};">
          ${val}
        </td>
      `).join('')}
    </tr>
  `;
}

function getCompareSpecRows(products) {
  const allKeys = new Set();
  products.forEach(p => Object.keys(p.specs || {}).forEach(k => allKeys.add(k)));

  return Array.from(allKeys).map(key => {
    const values = products.map(p => escapeHtml((p.specs && p.specs[key]) || '—'));
    return renderCompareRow(key, values);
  }).join('');
}

function addCompareToCart(productId) {
  if (Store.addToCart(productId)) {
    Toast.show('Added to cart!', 'cart');
  }
}

function removeFromCompare(productId) {
  Store.toggleCompare(productId);
  renderComparePage();
}

function clearCompare() {
  Store.clearCompare();
  renderComparePage();
}

Router.register('compare', renderComparePage);
