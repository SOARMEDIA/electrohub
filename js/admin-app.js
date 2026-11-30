// ===========================
// ELECTROHUB STANDALONE ADMIN PORTAL
// ===========================

const AdminApp = (() => {
  let user = null;
  let summary = null;
  let products = [];
  let activeTab = 'overview'; // overview | orders | products | promos | support
  let orderFilter = 'All';
  let productSearch = '';
  let uploadedImageUrl = '';

  async function init() {
    try {
      const me = await Api.getMe();
      user = me.user;
    } catch {
      user = null;
    }

    if (!user || user.role !== 'admin') {
      renderLogin();
      return;
    }
    await loadDashboard();
  }

  async function loadDashboard() {
    try {
      const [sumRes, prodRes] = await Promise.all([Api.getAdminSummary(), Api.getProducts()]);
      summary = sumRes;
      products = prodRes.products || [];
      renderShell();
    } catch (err) {
      Toast.show(err.message, 'error');
      renderLogin();
    }
  }

  function renderLogin() {
    document.getElementById('admin-root').innerHTML = `
      <div class="adm-login-wrap">
        <div class="adm-login-card">
          <div style="display:flex; align-items:center; gap:10px; margin-bottom:20px;">
            <div class="top-header__logo-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="white" stroke="none"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
            </div>
            <div>
              <div style="font-size:20px; font-weight:800; color:var(--dark);">Electro<span style="color:var(--primary);">Hub</span> Admin</div>
              <div style="font-size:12px; color:var(--grey-2);">Store Management Portal</div>
            </div>
          </div>

          <div class="form-group">
            <label class="input-label">Admin Email</label>
            <input class="input" id="adm-email" type="email" placeholder="admin@electrohub.com.gh">
          </div>
          <div class="form-group">
            <label class="input-label">Password</label>
            <input class="input" id="adm-pass" type="password" placeholder="Enter password" onkeydown="if(event.key==='Enter') AdminApp.login()">
          </div>

          <button class="btn btn-primary btn-full btn-lg" onclick="AdminApp.login()">Sign In to Admin</button>

          <div style="margin-top:16px; display:flex; justify-content:space-between; align-items:center; font-size:12px;">
            <a href="/" style="color:var(--primary); font-weight:600;">← Back to Storefront</a>
            <button style="color:var(--grey-2); font-weight:600;" onclick="AdminApp.fillDemo()">Fill Demo Admin</button>
          </div>
        </div>
      </div>
    `;
  }

  function fillDemo() {
    document.getElementById('adm-email').value = 'admin@electrohub.com.gh';
    document.getElementById('adm-pass').value = 'Admin1234!';
  }

  async function login() {
    const email = document.getElementById('adm-email').value.trim();
    const password = document.getElementById('adm-pass').value;
    try {
      const res = await Api.login({ email, password });
      if (res.user.role !== 'admin') {
        Toast.show('This account is not a store administrator', 'error');
        return;
      }
      user = res.user;
      Toast.show(`Welcome, ${user.firstName}!`, 'success');
      await loadDashboard();
    } catch (err) {
      Toast.show(err.message, 'error');
    }
  }

  async function logout() {
    await Api.logout().catch(() => {});
    user = null;
    renderLogin();
  }

  function setTab(tab) {
    activeTab = tab;
    renderShell();
  }

  function renderShell() {
    const tabs = [
      { id: 'overview', label: 'Overview' },
      { id: 'orders', label: 'Orders', badge: summary.activeOrders },
      { id: 'products', label: 'Products', badge: summary.totalProducts },
      { id: 'promos', label: 'Promo Codes', badge: (summary.promos || []).length },
      { id: 'support', label: 'Support Inbox', badge: summary.openTicketsCount || 0 },
    ];

    document.getElementById('admin-root').innerHTML = `
      <div class="adm-shell">
        <aside class="adm-sidebar">
          <div class="adm-brand">
            <div class="top-header__logo-icon" style="width:34px; height:34px;">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="white" stroke="none"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
            </div>
            <div>
              <div style="font-size:15px; font-weight:800; color:white;">ElectroHub</div>
              <div style="font-size:11px; color:rgba(255,255,255,0.5);">Admin Portal</div>
            </div>
          </div>

          ${tabs.map(t => `
            <button class="adm-nav-btn ${activeTab === t.id ? 'active' : ''}" onclick="AdminApp.setTab('${t.id}')">
              <span>${t.label}</span>
              ${t.badge !== undefined ? `<span style="font-size:11px; padding:2px 8px; border-radius:99px; background:rgba(255,255,255,0.16);">${t.badge}</span>` : ''}
            </button>
          `).join('')}

          <div style="margin-top:auto; padding-top:16px; border-top:1px solid rgba(255,255,255,0.1); display:flex; flex-direction:column; gap:8px;">
            <a href="/" class="adm-nav-btn" style="color:#6EE7B7;">View Storefront ↗</a>
            <button class="adm-nav-btn" style="color:#FCA5A5;" onclick="AdminApp.logout()">Sign Out</button>
          </div>
        </aside>

        <div class="adm-main">
          <header class="adm-topbar">
            <div>
              <div style="font-size:18px; font-weight:800; color:var(--dark); text-transform:capitalize;">${activeTab}</div>
              <div style="font-size:12px; color:var(--grey-2);">Signed in as ${escapeHtml(user.firstName)} ${escapeHtml(user.lastName)} (${escapeHtml(user.email)})</div>
            </div>
            <div style="display:flex; gap:10px; align-items:center;">
              <button class="btn btn-ghost btn-sm" onclick="AdminApp.loadDashboard()">Refresh Data</button>
              <button class="btn btn-primary btn-sm" onclick="AdminApp.openProductModal()">+ Add Product</button>
            </div>
          </header>

          <main class="adm-content">
            ${activeTab === 'overview' ? renderOverview() : ''}
            ${activeTab === 'orders' ? renderOrders() : ''}
            ${activeTab === 'products' ? renderProducts() : ''}
            ${activeTab === 'promos' ? renderPromos() : ''}
            ${activeTab === 'support' ? renderSupport() : ''}
          </main>
        </div>
      </div>
      <div id="adm-modal-host"></div>
    `;
  }

  function renderOverview() {
    return `
      <div class="adm-kpis">
        <div class="adm-kpi">
          <div class="adm-kpi__label">Total Revenue</div>
          <div class="adm-kpi__value" style="color:var(--primary);">${formatPrice(summary.totalRevenue)}</div>
        </div>
        <div class="adm-kpi">
          <div class="adm-kpi__label">Active / Total Orders</div>
          <div class="adm-kpi__value">${summary.activeOrders} / ${summary.totalOrders}</div>
        </div>
        <div class="adm-kpi">
          <div class="adm-kpi__label">Catalog Products</div>
          <div class="adm-kpi__value">${summary.totalProducts}</div>
        </div>
        <div class="adm-kpi">
          <div class="adm-kpi__label">Low Stock (&le; 5)</div>
          <div class="adm-kpi__value" style="color:${summary.lowStockCount > 0 ? 'var(--error)' : 'var(--success)'};">${summary.lowStockCount}</div>
        </div>
      </div>

      <div class="adm-panel">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px;">
          <h3 style="font-size:16px; font-weight:700;">Recent Orders</h3>
          <button class="btn btn-ghost btn-sm" onclick="AdminApp.setTab('orders')">Manage All →</button>
        </div>
        ${renderOrdersTable(summary.recentOrders.slice(0, 6))}
      </div>

      <div class="adm-panel">
        <h3 style="font-size:16px; font-weight:700; margin-bottom:14px;">Low Stock Alerts (&le; 5 units)</h3>
        ${summary.lowStockProducts.length === 0 ? `<p style="font-size:13px; color:var(--grey-2);">All products are well stocked.</p>` : `
          <div style="display:flex; flex-direction:column; gap:10px;">
            ${summary.lowStockProducts.map(p => `
              <div style="display:flex; align-items:center; justify-content:space-between; gap:12px; padding:10px 12px; background:var(--grey-5); border-radius:var(--radius-md);">
                <div style="display:flex; align-items:center; gap:10px;">
                  <img src="${escapeHtml(p.imageUrl)}" alt="" style="width:38px; height:38px; object-fit:contain;">
                  <div>
                    <div style="font-size:14px; font-weight:700;">${escapeHtml(p.name)}</div>
                    <div style="font-size:12px; color:var(--error); font-weight:600;">Only ${p.stock} left</div>
                  </div>
                </div>
                <button class="btn btn-outline btn-sm" onclick="AdminApp.adjustStock(${p.id}, ${p.stock + 10})">+10 Restock</button>
              </div>
            `).join('')}
          </div>
        `}
      </div>
    `;
  }

  function renderOrders() {
    const statuses = ['All', 'Processing', 'Confirmed', 'Packed', 'Shipped', 'Delivered', 'Cancelled'];
    const filtered = orderFilter === 'All'
      ? summary.recentOrders
      : summary.recentOrders.filter(o => o.status === orderFilter);

    return `
      <div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:16px;">
        ${statuses.map(s => `
          <button class="chip ${orderFilter === s ? 'active' : ''}" onclick="AdminApp.setOrderFilter('${s}')">${s}</button>
        `).join('')}
      </div>
      <div class="adm-panel">
        ${renderOrdersTable(filtered)}
      </div>
    `;
  }

  function renderOrdersTable(orders) {
    if (!orders.length) return `<p style="font-size:13px; color:var(--grey-2);">No orders match this filter.</p>`;
    const statuses = ['Processing', 'Confirmed', 'Packed', 'Shipped', 'Delivered', 'Cancelled'];
    return `
      <div class="adm-table-wrap">
        <table class="adm-table">
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Customer</th>
              <th>Delivery</th>
              <th>Items</th>
              <th>Total</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${orders.map(o => `
              <tr>
                <td><strong>#${escapeHtml(o.id)}</strong><div style="font-size:11px; color:var(--grey-2);">${escapeHtml(o.date)}</div></td>
                <td>${escapeHtml(o.customerName)}<div style="font-size:11px; color:var(--grey-2);">${escapeHtml(o.customerPhone)}</div></td>
                <td>${escapeHtml(o.address)}<div style="font-size:11px; color:var(--grey-2);">${escapeHtml(o.paymentMethod.toUpperCase())} · ${escapeHtml(o.paymentStatus)}</div></td>
                <td>${o.items.map(i => `${escapeHtml(i.name)} ×${i.qty}`).join(', ')}</td>
                <td><strong style="color:var(--primary);">${formatPrice(o.total)}</strong></td>
                <td>
                  <select class="input" style="padding:6px 10px; font-size:12px; min-width:130px;" onchange="AdminApp.changeOrderStatus('${escapeHtml(o.id)}', this.value)">
                    ${statuses.map(s => `<option value="${s}" ${o.status === s ? 'selected' : ''}>${s}</option>`).join('')}
                  </select>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  function renderProducts() {
    const q = productSearch.toLowerCase().trim();
    const list = q
      ? products.filter(p => p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q) || p.category.toLowerCase().includes(q))
      : products;

    return `
      <div style="display:flex; gap:12px; margin-bottom:16px; flex-wrap:wrap; align-items:center;">
        <input class="input" style="max-width:340px;" placeholder="Filter products by name, brand, category..." value="${escapeHtml(productSearch)}" oninput="AdminApp.setProductSearch(this.value)">
        <button class="btn btn-primary btn-sm" onclick="AdminApp.openProductModal()">+ Add New Product</button>
      </div>

      <div class="adm-panel">
        <div class="adm-table-wrap">
          <table class="adm-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${list.map(p => `
                <tr>
                  <td>
                    <div style="display:flex; align-items:center; gap:10px;">
                      <img src="${escapeHtml(p.imageUrl)}" alt="" style="width:42px; height:42px; object-fit:contain; background:var(--grey-5); border-radius:8px; padding:4px;">
                      <div>
                        <strong>${escapeHtml(p.name)}</strong>
                        <div style="font-size:11px; color:var(--grey-2);">${escapeHtml(p.brand)} ${p.badge ? `· ${escapeHtml(p.badge)}` : ''}</div>
                      </div>
                    </div>
                  </td>
                  <td style="text-transform:capitalize;">${escapeHtml(p.category)}</td>
                  <td><strong style="color:var(--primary);">${formatPrice(p.price)}</strong>${p.oldPrice ? `<div style="font-size:11px; color:var(--grey-3); text-decoration:line-through;">${formatPrice(p.oldPrice)}</div>` : ''}</td>
                  <td>
                    <span style="font-weight:700; color:${p.stock <= 5 ? 'var(--error)' : 'var(--success)'};">${p.stock}</span>
                  </td>
                  <td>
                    <div style="display:flex; gap:6px;">
                      <button class="btn btn-ghost btn-sm" onclick="AdminApp.adjustStock(${p.id}, ${p.stock + 5})">+5</button>
                      <button class="btn btn-outline btn-sm" onclick="AdminApp.openProductModal(${p.id})">Edit</button>
                      <button class="btn btn-ghost btn-sm" style="color:var(--error);" onclick="AdminApp.deleteProduct(${p.id})">Delete</button>
                    </div>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function openProductModal(productId = null) {
    const p = productId ? products.find(x => x.id === productId) : null;
    uploadedImageUrl = p?.imageUrl || '';
    const cats = ['phones', 'laptops', 'tablets', 'tvs', 'fridges', 'ac', 'accessories'];

    document.getElementById('adm-modal-host').innerHTML = `
      <div class="adm-modal-backdrop" onclick="if(event.target===this) AdminApp.closeModal()">
        <div class="adm-modal">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px;">
            <h3 style="font-size:18px; font-weight:800;">${p ? 'Edit Product' : 'Add New Product'}</h3>
            <button style="font-size:22px; color:var(--grey-2);" onclick="AdminApp.closeModal()">&times;</button>
          </div>

          <div class="form-group">
            <label class="input-label">Product Name *</label>
            <input class="input" id="pm-name" value="${escapeHtml(p?.name || '')}" placeholder="e.g. Samsung Galaxy A55 5G">
          </div>

          <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
            <div class="form-group">
              <label class="input-label">Brand *</label>
              <input class="input" id="pm-brand" value="${escapeHtml(p?.brand || '')}" placeholder="e.g. Samsung">
            </div>
            <div class="form-group">
              <label class="input-label">Category *</label>
              <select class="input" id="pm-cat">
                ${cats.map(c => `<option value="${c}" ${p?.category === c ? 'selected' : ''}>${c.toUpperCase()}</option>`).join('')}
              </select>
            </div>
          </div>

          <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:10px;">
            <div class="form-group">
              <label class="input-label">Price (₵) *</label>
              <input class="input" id="pm-price" type="number" value="${p?.price || ''}">
            </div>
            <div class="form-group">
              <label class="input-label">Old Price (₵)</label>
              <input class="input" id="pm-old" type="number" value="${p?.oldPrice || ''}">
            </div>
            <div class="form-group">
              <label class="input-label">Stock *</label>
              <input class="input" id="pm-stock" type="number" value="${p?.stock ?? 10}">
            </div>
          </div>

          <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px; align-items:center;">
            <div class="form-group">
              <label class="input-label">Badge</label>
              <select class="input" id="pm-badge">
                ${['', 'Hot', 'New', 'Sale'].map(b => `<option value="${b}" ${(p?.badge || '') === b ? 'selected' : ''}>${b || 'None'}</option>`).join('')}
              </select>
            </div>
            <div class="form-group" style="display:flex; align-items:center; gap:8px; padding-top:16px;">
              <input type="checkbox" id="pm-featured" ${p?.featured ? 'checked' : ''} style="accent-color:var(--primary);">
              <label for="pm-featured" style="font-size:13px; font-weight:600;">Featured on Home</label>
            </div>
          </div>

          <div class="form-group">
            <label class="input-label">Product Image (Upload file or paste URL)</label>
            <div style="display:flex; gap:10px; align-items:center; margin-bottom:8px;">
              <img id="pm-img-preview" src="${escapeHtml(uploadedImageUrl || '/assets/products/iphone-15-pro-max.svg')}" style="width:52px; height:52px; object-fit:contain; background:var(--grey-5); border-radius:10px; padding:4px;">
              <input type="file" id="pm-file" accept="image/png,image/jpeg,image/webp,image/svg+xml" onchange="AdminApp.handleImageUpload(this)">
            </div>
            <input class="input" id="pm-image-url" value="${escapeHtml(uploadedImageUrl)}" placeholder="/assets/products/..." oninput="document.getElementById('pm-img-preview').src=this.value">
          </div>

          <div class="form-group">
            <label class="input-label">Description</label>
            <textarea class="input" id="pm-desc" rows="3">${escapeHtml(p?.description || '')}</textarea>
          </div>

          <div style="display:flex; gap:10px;">
            <button class="btn btn-ghost" style="flex:1;" onclick="AdminApp.closeModal()">Cancel</button>
            <button class="btn btn-primary" style="flex:2;" onclick="AdminApp.saveProduct(${p ? p.id : 'null'})">${p ? 'Save Changes' : 'Publish Product'}</button>
          </div>
        </div>
      </div>
    `;
  }

  function closeModal() {
    const host = document.getElementById('adm-modal-host');
    if (host) host.innerHTML = '';
  }

  function handleImageUpload(input) {
    const file = input.files && input.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const res = await Api.uploadImage(file.name, reader.result);
        uploadedImageUrl = res.url;
        document.getElementById('pm-image-url').value = res.url;
        document.getElementById('pm-img-preview').src = res.url;
        Toast.show('Image uploaded!', 'success');
      } catch (err) {
        Toast.show(err.message, 'error');
      }
    };
    reader.readAsDataURL(file);
  }

  async function saveProduct(productId) {
    const payload = {
      name: document.getElementById('pm-name').value,
      brand: document.getElementById('pm-brand').value,
      category: document.getElementById('pm-cat').value,
      price: Number(document.getElementById('pm-price').value),
      oldPrice: document.getElementById('pm-old').value ? Number(document.getElementById('pm-old').value) : null,
      stock: Number(document.getElementById('pm-stock').value),
      badge: document.getElementById('pm-badge').value || null,
      featured: document.getElementById('pm-featured').checked,
      imageUrl: document.getElementById('pm-image-url').value.trim(),
      description: document.getElementById('pm-desc').value,
    };
    try {
      if (productId) {
        await Api.updateProduct(productId, payload);
        Toast.show('Product updated!', 'success');
      } else {
        await Api.createProduct(payload);
        Toast.show('Product created!', 'success');
      }
      closeModal();
      await loadDashboard();
    } catch (err) {
      Toast.show(err.message, 'error');
    }
  }

  function renderPromos() {
    const promos = summary.promos || [];
    return `
      <div class="adm-panel">
        <h3 style="font-size:16px; font-weight:700; margin-bottom:12px;">Create Promo Code</h3>
        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(150px, 1fr)); gap:10px; margin-bottom:12px;">
          <input class="input" id="prm-code" placeholder="Code (e.g. GHANA25)">
          <input class="input" id="prm-pct" type="number" placeholder="Discount % (e.g. 15)">
          <input class="input" id="prm-min" type="number" placeholder="Min order ₵ (0)">
        </div>
        <button class="btn btn-primary btn-sm" onclick="AdminApp.createPromo()">Add Promo Code</button>
      </div>

      <div class="adm-panel">
        <div style="display:flex; flex-direction:column; gap:10px;">
          ${promos.map(p => `
            <div style="display:flex; justify-content:space-between; align-items:center; padding:12px; background:var(--grey-5); border-radius:var(--radius-md);">
              <div>
                <strong>${escapeHtml(p.code)}</strong>
                <div style="font-size:12px; color:var(--grey-2);">${p.discountPct}% off · Min order ${formatPrice(p.minOrder)}</div>
              </div>
              <button class="btn btn-sm ${p.active ? 'btn-primary' : 'btn-ghost'}" onclick="AdminApp.togglePromo('${escapeHtml(p.code)}')">${p.active ? 'Active' : 'Paused'}</button>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  function renderSupport() {
    const tickets = summary.tickets || [];
    if (!tickets.length) return `<div class="adm-panel"><p style="color:var(--grey-2); font-size:14px;">No customer support messages yet.</p></div>`;
    return `
      <div style="display:flex; flex-direction:column; gap:14px;">
        ${tickets.map(t => `
          <div class="adm-panel" style="margin:0;">
            <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:6px;">
              <div>
                <strong>${escapeHtml(t.subject)}</strong>
                <div style="font-size:12px; color:var(--grey-2);">${escapeHtml(t.name)} ${t.email ? `· ${escapeHtml(t.email)}` : ''} ${t.orderId ? `· Order #${escapeHtml(t.orderId)}` : ''}</div>
              </div>
              <span class="badge ${t.status === 'Open' ? 'badge-primary' : 'badge-success'}">${escapeHtml(t.status)}</span>
            </div>
            <p style="font-size:13px; color:var(--grey-1); margin-bottom:10px;">${escapeHtml(t.message)}</p>
            ${t.adminReply ? `<div style="padding:10px; background:var(--grey-5); border-radius:8px; font-size:12px; margin-bottom:10px;"><strong>Reply:</strong> ${escapeHtml(t.adminReply)}</div>` : ''}
            <div style="display:flex; gap:8px;">
              <input class="input" id="adm-reply-${t.id}" placeholder="Write reply to customer..." style="padding:8px 12px;">
              <button class="btn btn-primary btn-sm" onclick="AdminApp.replyTicket(${t.id})">Send &amp; Resolve</button>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  return {
    init,
    loadDashboard,
    login,
    logout,
    fillDemo,
    setTab,
    setOrderFilter: (f) => { orderFilter = f; renderShell(); },
    setProductSearch: (q) => { productSearch = q; renderShell(); },
    openProductModal,
    closeModal,
    handleImageUpload,
    saveProduct,
    adjustStock: async (id, stock) => {
      try {
        await Api.updateProduct(id, { stock });
        Toast.show('Stock updated', 'success');
        await loadDashboard();
      } catch (err) { Toast.show(err.message, 'error'); }
    },
    deleteProduct: async (id) => {
      if (!confirm('Delete this product?')) return;
      try {
        await Api.deleteProduct(id);
        Toast.show('Product deleted', 'info');
        await loadDashboard();
      } catch (err) { Toast.show(err.message, 'error'); }
    },
    changeOrderStatus: async (orderId, status) => {
      try {
        await Api.updateOrderStatus(orderId, status);
        Toast.show(`Order #${orderId} updated to ${status}`, 'success');
        await loadDashboard();
      } catch (err) { Toast.show(err.message, 'error'); }
    },
    createPromo: async () => {
      try {
        await Api.createPromo({
          code: document.getElementById('prm-code').value,
          discountPct: Number(document.getElementById('prm-pct').value),
          minOrder: Number(document.getElementById('prm-min').value || 0),
        });
        Toast.show('Promo created!', 'success');
        await loadDashboard();
      } catch (err) { Toast.show(err.message, 'error'); }
    },
    togglePromo: async (code) => {
      try {
        await Api.togglePromo(code);
        Toast.show(`Promo ${code} updated`, 'info');
        await loadDashboard();
      } catch (err) { Toast.show(err.message, 'error'); }
    },
    replyTicket: async (id) => {
      const reply = document.getElementById(`adm-reply-${id}`)?.value?.trim() || 'Resolved by ElectroHub Support.';
      try {
        await Api.replySupportTicket(id, { reply, status: 'Resolved' });
        Toast.show('Ticket resolved!', 'success');
        await loadDashboard();
      } catch (err) { Toast.show(err.message, 'error'); }
    },
  };
})();

document.addEventListener('DOMContentLoaded', () => AdminApp.init());
