// ===========================
// STORE ADMIN DASHBOARD
// ===========================

let adminTab = 'orders'; // 'orders' | 'inventory' | 'add' | 'promos' | 'support'

async function renderAdminPage() {
  if (!Store.isAdmin()) {
    Toast.show('Store admin access required', 'error');
    Router.navigate('profile');
    return;
  }

  const page = document.getElementById('page-admin');
  page.innerHTML = `
    <div class="page-header">
      <button class="back-btn" onclick="Router.navigate('profile')">←</button>
      <span class="page-header__title">Store Admin</span>
      <button class="btn btn-ghost btn-sm" onclick="renderAdminPage()">Refresh</button>
    </div>
    <div style="padding:24px; text-align:center; color:var(--grey-2);">Loading store data...</div>
  `;

  try {
    const summary = await Api.getAdminSummary();
    drawAdminDashboard(summary);
  } catch (err) {
    page.innerHTML = `
      <div class="page-header">
        <button class="back-btn" onclick="Router.navigate('profile')">←</button>
        <span class="page-header__title">Store Admin</span>
      </div>
      <div class="empty-state">
        <div class="empty-state__title">Could not load admin dashboard</div>
        <div class="empty-state__text">${escapeHtml(err.message)}</div>
      </div>
    `;
  }
}

function drawAdminDashboard(summary) {
  const page = document.getElementById('page-admin');
  page.innerHTML = `
    <div class="page-header">
      <button class="back-btn" onclick="Router.navigate('profile')">←</button>
      <span class="page-header__title">Store Admin</span>
      <button class="btn btn-ghost btn-sm" onclick="renderAdminPage()">Refresh</button>
    </div>

    <!-- KPI CARDS -->
    <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(150px, 1fr)); gap:12px; padding:16px;">
      <div style="padding:14px; background:var(--grey-5); border-radius:var(--radius-lg);">
        <div style="font-size:12px; color:var(--grey-2);">Total Revenue</div>
        <div style="font-size:20px; font-weight:800; color:var(--primary); margin-top:4px;">${formatPrice(summary.totalRevenue)}</div>
      </div>
      <div style="padding:14px; background:var(--grey-5); border-radius:var(--radius-lg);">
        <div style="font-size:12px; color:var(--grey-2);">Active Orders</div>
        <div style="font-size:20px; font-weight:800; color:var(--dark); margin-top:4px;">${summary.activeOrders} / ${summary.totalOrders}</div>
      </div>
      <div style="padding:14px; background:var(--grey-5); border-radius:var(--radius-lg);">
        <div style="font-size:12px; color:var(--grey-2);">Catalog SKUs</div>
        <div style="font-size:20px; font-weight:800; color:var(--dark); margin-top:4px;">${summary.totalProducts}</div>
      </div>
      <div style="padding:14px; background:var(--grey-5); border-radius:var(--radius-lg);">
        <div style="font-size:12px; color:var(--grey-2);">Low Stock / Open Tickets</div>
        <div style="font-size:20px; font-weight:800; color:${summary.lowStockCount > 0 || summary.openTicketsCount > 0 ? 'var(--error)' : 'var(--success)'}; margin-top:4px;">${summary.lowStockCount} / ${summary.openTicketsCount || 0}</div>
      </div>
    </div>

    <!-- TABS -->
    <div style="display:flex; gap:8px; padding:0 16px 12px; overflow-x:auto;">
      <button class="chip ${adminTab === 'orders' ? 'active' : ''}" onclick="switchAdminTab('orders')">Orders (${summary.recentOrders.length})</button>
      <button class="chip ${adminTab === 'inventory' ? 'active' : ''}" onclick="switchAdminTab('inventory')">Inventory</button>
      <button class="chip ${adminTab === 'add' ? 'active' : ''}" onclick="switchAdminTab('add')">+ Product</button>
      <button class="chip ${adminTab === 'promos' ? 'active' : ''}" onclick="switchAdminTab('promos')">Promos (${(summary.promos || []).length})</button>
      <button class="chip ${adminTab === 'support' ? 'active' : ''}" onclick="switchAdminTab('support')">Support (${summary.openTicketsCount || 0})</button>
    </div>

    <div style="padding:0 16px 24px;">
      ${adminTab === 'orders' ? renderAdminOrders(summary.recentOrders) : ''}
      ${adminTab === 'inventory' ? renderAdminInventory() : ''}
      ${adminTab === 'add' ? renderAdminAddProduct() : ''}
      ${adminTab === 'promos' ? renderAdminPromos(summary.promos || []) : ''}
      ${adminTab === 'support' ? renderAdminSupport(summary.tickets || []) : ''}
    </div>
  `;
}

function switchAdminTab(tab) {
  adminTab = tab;
  renderAdminPage();
}

function renderAdminOrders(orders) {
  if (!orders.length) {
    return `<div style="text-align:center; padding:24px; color:var(--grey-2);">No orders placed yet.</div>`;
  }
  const statuses = ['Processing', 'Confirmed', 'Packed', 'Shipped', 'Delivered', 'Cancelled'];
  return `
    <div style="display:flex; flex-direction:column; gap:12px;">
      ${orders.map(o => `
        <div class="card" style="padding:14px;">
          <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:8px;">
            <div>
              <div style="font-size:14px; font-weight:800; color:var(--dark);">#${escapeHtml(o.id)}</div>
              <div style="font-size:12px; color:var(--grey-2);">${escapeHtml(o.customerName)} · ${escapeHtml(o.customerPhone)}</div>
              <div style="font-size:12px; color:var(--grey-2);">${escapeHtml(o.address)}</div>
            </div>
            <div style="text-align:right;">
              <div style="font-size:15px; font-weight:800; color:var(--primary);">${formatPrice(o.total)}</div>
              <div style="font-size:11px; color:var(--grey-2);">${o.items.length} item(s) · ${escapeHtml(o.paymentMethod.toUpperCase())}</div>
            </div>
          </div>

          <div style="display:flex; gap:8px; align-items:center; margin-top:10px;">
            <select class="input" style="padding:8px 10px; font-size:13px;" onchange="adminChangeOrderStatus('${escapeHtml(o.id)}', this.value)">
              ${statuses.map(s => `<option value="${s}" ${o.status === s ? 'selected' : ''}>${s}</option>`).join('')}
            </select>
            <button class="btn btn-outline btn-sm" onclick="Router.navigate('tracking', {orderId: '${escapeHtml(o.id)}'})">View</button>
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

async function adminChangeOrderStatus(orderId, status) {
  try {
    await Api.updateOrderStatus(orderId, status);
    Toast.show(`Order #${orderId} updated to ${status}`, 'success');
    renderAdminPage();
  } catch (err) {
    Toast.show(err.message, 'error');
  }
}

function renderAdminInventory() {
  return `
    <div style="display:flex; flex-direction:column; gap:12px;">
      ${PRODUCTS.map(p => `
        <div class="card" style="padding:12px; display:flex; align-items:center; gap:12px; flex-wrap:wrap;">
          <div style="width:48px; height:48px; background:var(--grey-5); border-radius:10px; padding:4px; flex-shrink:0;">
            ${renderProductVisual(p)}
          </div>
          <div style="flex:1; min-width:140px;">
            <div style="font-size:14px; font-weight:700; color:var(--dark);">${escapeHtml(p.name)}</div>
            <div style="font-size:12px; color:var(--grey-2);">${formatPrice(p.price)} · Stock: <strong style="color:${p.stock <= 5 ? 'var(--error)' : 'var(--success)'};">${p.stock}</strong> ${p.badge ? `· ${escapeHtml(p.badge)}` : ''}</div>
          </div>
          <div style="display:flex; gap:6px; align-items:center;">
            <button class="btn btn-ghost btn-sm" onclick="adminAdjustStock(${p.id}, ${Math.max(0, p.stock - 1)})">−1</button>
            <button class="btn btn-outline btn-sm" onclick="adminAdjustStock(${p.id}, ${p.stock + 5})">+5</button>
            <button class="btn btn-dark btn-sm" onclick="openEditProductModal(${p.id})">Edit</button>
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

function openEditProductModal(productId) {
  const p = getProductById(productId);
  if (!p) return;
  const sheet = ensureInfoSheet();
  sheet.innerHTML = `
    <div class="bottom-sheet__handle"></div>
    <div style="padding:0 16px 24px; max-height:85vh; overflow-y:auto;">
      <div style="font-size:18px; font-weight:800; color:var(--dark); margin-bottom:14px;">Edit Product</div>
      <div class="form-group">
        <label class="input-label">Name</label>
        <input class="input" id="epd-name" value="${escapeHtml(p.name)}">
      </div>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
        <div class="form-group">
          <label class="input-label">Price (₵)</label>
          <input class="input" id="epd-price" type="number" value="${p.price}">
        </div>
        <div class="form-group">
          <label class="input-label">Old Price (₵)</label>
          <input class="input" id="epd-old" type="number" value="${p.oldPrice || ''}" placeholder="Optional">
        </div>
      </div>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
        <div class="form-group">
          <label class="input-label">Stock</label>
          <input class="input" id="epd-stock" type="number" value="${p.stock}">
        </div>
        <div class="form-group">
          <label class="input-label">Badge</label>
          <select class="input" id="epd-badge">
            ${['', 'Hot', 'New', 'Sale'].map(b => `<option value="${b}" ${(p.badge || '') === b ? 'selected' : ''}>${b || 'None'}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="form-group" style="display:flex; align-items:center; gap:8px;">
        <input type="checkbox" id="epd-featured" ${p.featured ? 'checked' : ''} style="accent-color:var(--primary);">
        <label for="epd-featured" style="font-size:14px;">Featured on Home Page</label>
      </div>
      <div style="display:flex; gap:10px;">
        <button class="btn btn-ghost" style="color:var(--error);" onclick="adminDeleteProduct(${p.id})">Delete</button>
        <button class="btn btn-primary" style="flex:1;" onclick="adminSaveProduct(${p.id})">Save Changes</button>
      </div>
    </div>
  `;
  showBottomSheet('info-sheet');
}

async function adminSaveProduct(productId) {
  try {
    await Api.updateProduct(productId, {
      name: document.getElementById('epd-name').value,
      price: Number(document.getElementById('epd-price').value),
      oldPrice: document.getElementById('epd-old').value ? Number(document.getElementById('epd-old').value) : null,
      stock: Number(document.getElementById('epd-stock').value),
      badge: document.getElementById('epd-badge').value || null,
      featured: document.getElementById('epd-featured').checked,
    });
    hideBottomSheet('info-sheet');
    await Store.syncFromServer();
    Toast.show('Product updated!', 'success');
    renderAdminPage();
  } catch (err) {
    Toast.show(err.message, 'error');
  }
}

async function adminDeleteProduct(productId) {
  if (!confirm('Delete this product from the store catalog?')) return;
  try {
    await Api.deleteProduct(productId);
    hideBottomSheet('info-sheet');
    await Store.syncFromServer();
    Toast.show('Product deleted', 'info');
    renderAdminPage();
  } catch (err) {
    Toast.show(err.message, 'error');
  }
}

async function adminAdjustStock(productId, newStock) {
  try {
    await Api.updateProduct(productId, { stock: newStock });
    await Store.syncFromServer();
    Toast.show('Stock updated', 'success');
    renderAdminPage();
  } catch (err) {
    Toast.show(err.message, 'error');
  }
}

function renderAdminAddProduct() {
  return `
    <div style="font-size:16px; font-weight:700; color:var(--dark); margin-bottom:12px;">Add New Store Product</div>
    <div class="form-group">
      <label class="input-label">Product Name *</label>
      <input class="input" id="adm-name" placeholder="e.g. MacBook Air M3 13&quot;">
    </div>
    <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
      <div class="form-group">
        <label class="input-label">Brand *</label>
        <input class="input" id="adm-brand" placeholder="e.g. Apple">
      </div>
      <div class="form-group">
        <label class="input-label">Category *</label>
        <select class="input" id="adm-cat">
          <option value="phones">Phones</option>
          <option value="laptops">Laptops</option>
          <option value="tablets">Tablets</option>
          <option value="tvs">TVs</option>
          <option value="fridges">Fridges</option>
          <option value="ac">Air Conditioners</option>
          <option value="accessories">Accessories</option>
        </select>
      </div>
    </div>
    <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
      <div class="form-group">
        <label class="input-label">Price (₵) *</label>
        <input class="input" id="adm-price" type="number" placeholder="7999">
      </div>
      <div class="form-group">
        <label class="input-label">Initial Stock *</label>
        <input class="input" id="adm-stock" type="number" value="10">
      </div>
    </div>
    <div class="form-group">
      <label class="input-label">Description</label>
      <textarea class="input" id="adm-desc" rows="3" placeholder="Key highlights and warranty details..."></textarea>
    </div>
    <button class="btn btn-primary btn-full" onclick="adminCreateProduct()">Publish Product</button>
  `;
}

async function adminCreateProduct() {
  try {
    await Api.createProduct({
      name: document.getElementById('adm-name').value,
      brand: document.getElementById('adm-brand').value,
      category: document.getElementById('adm-cat').value,
      price: Number(document.getElementById('adm-price').value),
      stock: Number(document.getElementById('adm-stock').value),
      description: document.getElementById('adm-desc').value,
      badge: 'New',
      featured: true,
    });
    await Store.syncFromServer();
    Toast.show('Product published to store!', 'success');
    adminTab = 'inventory';
    renderAdminPage();
  } catch (err) {
    Toast.show(err.message, 'error');
  }
}

function renderAdminPromos(promos) {
  return `
    <div style="margin-bottom:16px; padding:14px; background:var(--grey-5); border-radius:var(--radius-lg);">
      <div style="font-size:15px; font-weight:700; color:var(--dark); margin-bottom:10px;">Create Promo Code</div>
      <div style="display:grid; grid-template-columns:1.2fr 1fr 1fr; gap:8px; margin-bottom:10px;">
        <input class="input" id="prm-code" placeholder="CODE (e.g. GHANA25)">
        <input class="input" id="prm-pct" type="number" placeholder="% Off (e.g. 15)">
        <input class="input" id="prm-min" type="number" placeholder="Min ₵ (0)">
      </div>
      <button class="btn btn-primary btn-sm" onclick="adminCreatePromo()">Add Promo Code</button>
    </div>

    <div style="display:flex; flex-direction:column; gap:10px;">
      ${promos.map(p => `
        <div class="card" style="padding:12px; display:flex; align-items:center; justify-content:space-between;">
          <div>
            <div style="font-size:14px; font-weight:800; color:var(--dark);">${escapeHtml(p.code)}</div>
            <div style="font-size:12px; color:var(--grey-2);">${p.discountPct}% off · Min order ${formatPrice(p.minOrder)}</div>
          </div>
          <button class="btn btn-sm ${p.active ? 'btn-primary' : 'btn-ghost'}" onclick="adminTogglePromo('${escapeHtml(p.code)}')">
            ${p.active ? 'Active' : 'Paused'}
          </button>
        </div>
      `).join('')}
    </div>
  `;
}

async function adminCreatePromo() {
  try {
    await Api.createPromo({
      code: document.getElementById('prm-code').value,
      discountPct: Number(document.getElementById('prm-pct').value),
      minOrder: Number(document.getElementById('prm-min').value || 0),
    });
    Toast.show('Promo code created!', 'success');
    renderAdminPage();
  } catch (err) {
    Toast.show(err.message, 'error');
  }
}

async function adminTogglePromo(code) {
  try {
    await Api.togglePromo(code);
    Toast.show(`Promo ${code} updated`, 'info');
    renderAdminPage();
  } catch (err) {
    Toast.show(err.message, 'error');
  }
}

function renderAdminSupport(tickets) {
  if (!tickets.length) {
    return `<div style="text-align:center; padding:24px; color:var(--grey-2);">No customer support messages yet.</div>`;
  }
  return `
    <div style="display:flex; flex-direction:column; gap:12px;">
      ${tickets.map(t => `
        <div class="card" style="padding:14px;">
          <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:6px;">
            <div>
              <div style="font-size:14px; font-weight:700; color:var(--dark);">${escapeHtml(t.subject)}</div>
              <div style="font-size:12px; color:var(--grey-2);">${escapeHtml(t.name)} ${t.email ? `· ${escapeHtml(t.email)}` : ''} ${t.orderId ? `· Order #${escapeHtml(t.orderId)}` : ''}</div>
            </div>
            <span class="badge ${t.status === 'Open' ? 'badge-primary' : 'badge-success'}">${escapeHtml(t.status)}</span>
          </div>
          <p style="font-size:13px; color:var(--grey-1); margin-bottom:10px;">${escapeHtml(t.message)}</p>
          ${t.adminReply ? `<div style="padding:8px 10px; background:var(--grey-5); border-radius:8px; font-size:12px; color:var(--dark); margin-bottom:8px;"><strong>Reply:</strong> ${escapeHtml(t.adminReply)}</div>` : ''}
          <div style="display:flex; gap:8px;">
            <input class="input" id="reply-input-${t.id}" placeholder="Write reply..." style="padding:8px 10px; font-size:13px;">
            <button class="btn btn-primary btn-sm" onclick="adminReplyTicket(${t.id})">Resolve</button>
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

async function adminReplyTicket(ticketId) {
  const reply = document.getElementById(`reply-input-${ticketId}`)?.value?.trim() || 'Resolved by ElectroHub Support.';
  try {
    await Api.replySupportTicket(ticketId, { reply, status: 'Resolved' });
    Toast.show('Ticket resolved!', 'success');
    renderAdminPage();
  } catch (err) {
    Toast.show(err.message, 'error');
  }
}

Router.register('admin', renderAdminPage);
