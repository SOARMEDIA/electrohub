// ===========================
// PROFILE PAGE
// ===========================

let darkMode = false;

async function renderProfilePage() {
  const user = Store.getUser();
  const orders = Store.getOrders();

  if (!user) {
    document.getElementById('page-profile').innerHTML = `
      <div class="page-header">
        <span class="page-header__title">My Profile</span>
      </div>
      <div class="empty-state">
        <div class="empty-state__icon"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--grey-3)" stroke-width="1.5"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg></div>
        <div class="empty-state__title">Not Signed In</div>
        <div class="empty-state__text">Sign in to manage your profile, orders, and saved addresses</div>
        <button class="btn btn-primary btn-lg" onclick="Router.navigate('auth')">Sign In / Register</button>
      </div>
    `;
    return;
  }

  let tickets = [];
  try {
    const res = await Api.getSupportTickets();
    tickets = res.tickets || [];
  } catch {
    tickets = [];
  }

  document.getElementById('page-profile').innerHTML = `
    <!-- HEADER BANNER -->
    <div style="
      background: linear-gradient(135deg, #1A1A1A 0%, #2D2D2D 100%);
      padding:32px 16px 24px;
      display:flex; align-items:center; gap:16px;
      position:relative; overflow:hidden;">
      <div style="
        position:absolute; top:-30px; right:-30px;
        width:120px; height:120px; border-radius:50%;
        background:var(--primary); opacity:0.15;"></div>
      <div style="
        width:72px; height:72px; border-radius:50%;
        background:var(--primary); display:flex; align-items:center;
        justify-content:center; flex-shrink:0;
        box-shadow:var(--shadow-primary); color:white; font-size:24px; font-weight:800;">
        ${escapeHtml(user.firstName[0] || 'U')}${escapeHtml(user.lastName[0] || '')}
      </div>
      <div style="flex:1; min-width:0;">
        <div style="font-size:20px; font-weight:800; color:white;">${escapeHtml(user.firstName)} ${escapeHtml(user.lastName)}</div>
        <div style="font-size:13px; color:rgba(255,255,255,0.65); margin-top:2px;">${escapeHtml(user.email)}</div>
        <div style="font-size:13px; color:rgba(255,255,255,0.65);">${escapeHtml(user.phone || '')}</div>
        <div style="margin-top:8px; display:inline-flex; align-items:center; gap:6px; background:var(--primary); color:white; padding:3px 10px; border-radius:20px; font-size:12px; font-weight:700;">
          ${user.role === 'admin' ? 'Store Admin' : 'Verified Member'}
        </div>
      </div>
    </div>

    <!-- STATS -->
    <div style="display:flex; border-bottom:1px solid var(--grey-5);">
      ${[
        { label: 'Orders', value: orders.length },
        { label: 'Wishlist', value: Store.getWishlistCount() },
        { label: 'Addresses', value: Store.getAddresses().length },
      ].map(s => `
        <div style="flex:1; text-align:center; padding:16px; border-right:1px solid var(--grey-5);">
          <div style="font-size:22px; font-weight:800; color:var(--primary);">${s.value}</div>
          <div style="font-size:12px; color:var(--grey-2);">${s.label}</div>
        </div>
      `).join('')}
    </div>

    ${user.role === 'admin' ? `
      <div style="padding:16px 16px 0;">
        <button class="btn btn-dark btn-full" onclick="Router.navigate('admin')">
          Open Store Admin Dashboard →
        </button>
      </div>
    ` : ''}

    <!-- MY ORDERS -->
    <div style="padding:16px;">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px;">
        <div style="font-size:17px; font-weight:700; color:var(--dark);">My Orders</div>
        <button style="font-size:13px; color:var(--primary); font-weight:600;" onclick="Router.navigate('tracking')">Lookup Order ID</button>
      </div>
      ${orders.length === 0 ? `
        <div style="text-align:center; padding:24px; color:var(--grey-2);">
          <div style="margin-bottom:12px;"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--grey-3)" stroke-width="1.5"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg></div>
          <div style="font-weight:600;">No orders yet</div>
          <button class="btn btn-primary btn-sm" style="margin-top:12px;" onclick="Router.navigate('shop')">Start Shopping</button>
        </div>
      ` : `
        <div style="display:flex; flex-direction:column; gap:12px;">
          ${orders.map(o => renderOrderCard(o)).join('')}
        </div>
      `}
    </div>

    <div class="divider-thick"></div>

    <!-- SUPPORT INQUIRIES -->
    <div style="padding:16px;">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
        <div style="font-size:17px; font-weight:700; color:var(--dark);">Support Inquiries</div>
        <button style="font-size:13px; color:var(--primary); font-weight:600;" onclick="openSupportModal()">+ New Message</button>
      </div>
      ${tickets.length === 0 ? `
        <div style="font-size:13px; color:var(--grey-2);">No support inquiries submitted yet.</div>
      ` : `
        <div style="display:flex; flex-direction:column; gap:10px;">
          ${tickets.map(t => `
            <div class="card" style="padding:12px;">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
                <span style="font-size:14px; font-weight:700; color:var(--dark);">${escapeHtml(t.subject)}</span>
                <span class="badge ${t.status === 'Open' ? 'badge-primary' : 'badge-success'}">${escapeHtml(t.status)}</span>
              </div>
              <div style="font-size:13px; color:var(--grey-1);">${escapeHtml(t.message)}</div>
              ${t.adminReply ? `<div style="margin-top:8px; padding:8px 10px; background:var(--grey-5); border-radius:8px; font-size:12px; color:var(--dark);"><strong>ElectroHub Reply:</strong> ${escapeHtml(t.adminReply)}</div>` : ''}
            </div>
          `).join('')}
        </div>
      `}
    </div>

    <div class="divider-thick"></div>

    <!-- MENU ITEMS -->
    <div style="padding:8px 0;">
      ${[
        { icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`, label: 'Edit Profile', action: 'showEditProfile()' },
        { icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>`, label: 'Delivery Addresses', action: 'showAddressBook()' },
        { icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`, label: 'My Wishlist', action: "Router.navigate('wishlist')" },
        { icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>`, label: 'Compare Products', action: "Router.navigate('compare')" },
        { icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`, label: 'Help & Support', action: 'openSupportModal()' },
        { icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`, label: darkMode ? 'Light Mode' : 'Dark Mode', action: 'toggleDarkMode()' },
      ].map(item => `
        <button style="
          display:flex; align-items:center; gap:14px;
          width:100%; padding:16px; text-align:left;
          border-bottom:1px solid var(--grey-5);"
          onclick="${item.action}">
          <span style="width:32px; text-align:center; color:var(--grey-2);">${item.icon}</span>
          <span style="font-size:15px; color:var(--dark); flex:1; font-weight:500;">${item.label}</span>
          <span style="color:var(--grey-3); font-size:18px;">›</span>
        </button>
      `).join('')}

      <button style="display:flex; align-items:center; gap:14px; width:100%; padding:16px; text-align:left;" onclick="handleLogout()">
        <span style="width:32px; text-align:center; color:var(--error);"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg></span>
        <span style="font-size:15px; color:var(--error); flex:1; font-weight:600;">Sign Out</span>
      </button>
    </div>

    <div style="text-align:center; padding:24px; color:var(--grey-3); font-size:12px;">
      ElectroHub v1.0.0 · Made in Ghana
    </div>
  `;
}

function renderOrderCard(order) {
  const statusColors = {
    Processing: 'var(--warning)',
    Confirmed: 'var(--info)',
    Packed: 'var(--info)',
    Shipped: 'var(--primary)',
    Delivered: 'var(--success)',
    Cancelled: 'var(--error)',
  };

  return `
    <div class="card" style="padding:14px;">
      <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:12px;">
        <div>
          <div style="font-size:14px; font-weight:700; color:var(--dark);">#${escapeHtml(order.id)}</div>
          <div style="font-size:12px; color:var(--grey-2); margin-top:2px;">${escapeHtml(order.date)} · ${order.items.length} item(s)</div>
        </div>
        <span style="
          font-size:12px; font-weight:700;
          color:${statusColors[order.status] || 'var(--grey-1)'};
          background:var(--grey-5);
          padding:4px 10px; border-radius:20px;">${escapeHtml(order.status)}</span>
      </div>

      <div style="display:flex; gap:8px; margin-bottom:12px; flex-wrap:wrap;">
        ${order.items.slice(0, 3).map(item => `
          <div style="
            display:flex; align-items:center; gap:6px;
            background:var(--grey-5); border-radius:8px; padding:6px 10px;
            font-size:12px;">
            <span style="width:20px; height:20px; display:inline-flex;">${renderProductVisual(item)}</span>
            <span style="color:var(--grey-1); max-width:90px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${escapeHtml(item.name)}</span>
            <span style="color:var(--grey-3);">x${item.qty}</span>
          </div>
        `).join('')}
        ${order.items.length > 3 ? `<span style="font-size:12px; color:var(--grey-2); align-self:center;">+${order.items.length - 3} more</span>` : ''}
      </div>

      <div style="display:flex; justify-content:space-between; align-items:center;">
        <span style="font-size:16px; font-weight:800; color:var(--primary);">${formatPrice(order.total)}</span>
        <div style="display:flex; gap:8px;">
          <button class="btn btn-ghost btn-sm" onclick="Router.navigate('tracking', {orderId: '${escapeHtml(order.id)}'})">Track</button>
          <button class="btn btn-outline btn-sm" onclick="reorderItems('${escapeHtml(order.id)}')">Reorder</button>
        </div>
      </div>
    </div>
  `;
}

function reorderItems(orderId) {
  const order = Store.getOrders().find(o => o.id === orderId);
  if (!order) return;
  let addedCount = 0;
  order.items.forEach(item => {
    if (Store.addToCart(item.id, item.qty, item.color)) addedCount++;
  });
  if (addedCount > 0) {
    Toast.show('Order items added to cart', 'cart');
    Router.navigate('cart');
  }
}

function ensureProfileSheet() {
  let sheet = document.getElementById('profile-sheet');
  if (!sheet) {
    sheet = document.createElement('div');
    sheet.id = 'profile-sheet';
    sheet.className = 'bottom-sheet';
    document.querySelector('.app-container').appendChild(sheet);
  }
  return sheet;
}

function showEditProfile() {
  const user = Store.getUser();
  if (!user) return;
  const sheet = ensureProfileSheet();
  sheet.innerHTML = `
    <div class="bottom-sheet__handle"></div>
    <div style="padding:0 16px 24px;">
      <div style="font-size:18px; font-weight:800; color:var(--dark); margin-bottom:16px;">Edit Profile</div>
      <div class="form-group">
        <label class="input-label">First Name</label>
        <input class="input" id="ep-fname" value="${escapeHtml(user.firstName)}">
      </div>
      <div class="form-group">
        <label class="input-label">Last Name</label>
        <input class="input" id="ep-lname" value="${escapeHtml(user.lastName)}">
      </div>
      <div class="form-group">
        <label class="input-label">Phone Number</label>
        <input class="input" id="ep-phone" value="${escapeHtml(user.phone || '')}">
      </div>
      <div class="form-group">
        <label class="input-label">Default Delivery Address</label>
        <input class="input" id="ep-address" value="${escapeHtml(user.address || '')}" placeholder="e.g. East Legon, Accra">
      </div>
      <div style="display:flex; gap:12px;">
        <button class="btn btn-ghost" style="flex:1;" onclick="hideBottomSheet('profile-sheet')">Cancel</button>
        <button class="btn btn-primary" style="flex:2;" onclick="saveProfileChanges()">Save Changes</button>
      </div>
    </div>
  `;
  showBottomSheet('profile-sheet');
}

async function saveProfileChanges() {
  try {
    const { user } = await Api.updateMe({
      firstName: document.getElementById('ep-fname').value,
      lastName: document.getElementById('ep-lname').value,
      phone: document.getElementById('ep-phone').value,
      address: document.getElementById('ep-address').value,
    });
    Store.updateUser(user);
    hideBottomSheet('profile-sheet');
    Toast.show('Profile updated!', 'success');
    renderProfilePage();
  } catch (err) {
    Toast.show(err.message, 'error');
  }
}

async function showAddressBook() {
  const sheet = ensureProfileSheet();
  let addresses = Store.getAddresses();
  try {
    const res = await Api.getAddresses();
    addresses = res.addresses || [];
    Store.setAddresses(addresses);
  } catch {
    // use cached
  }

  sheet.innerHTML = `
    <div class="bottom-sheet__handle"></div>
    <div style="padding:0 16px 24px; max-height:80vh; overflow-y:auto;">
      <div style="font-size:18px; font-weight:800; color:var(--dark); margin-bottom:12px;">Delivery Addresses</div>

      ${addresses.length === 0 ? `<p style="font-size:13px; color:var(--grey-2); margin-bottom:16px;">No saved addresses yet.</p>` : `
        <div style="display:flex; flex-direction:column; gap:10px; margin-bottom:16px;">
          ${addresses.map(a => `
            <div style="padding:12px; background:var(--grey-5); border-radius:var(--radius-md); display:flex; justify-content:space-between; align-items:flex-start;">
              <div style="font-size:13px;">
                <div style="font-weight:700; color:var(--dark);">${escapeHtml(a.label)} ${a.isDefault ? '<span class="badge badge-primary" style="margin-left:6px;">Default</span>' : ''}</div>
                <div>${escapeHtml(a.fullName)} · ${escapeHtml(a.phone)}</div>
                <div style="color:var(--grey-2);">${escapeHtml(a.city)}, ${escapeHtml(a.region)} ${a.digitalAddress ? `(${escapeHtml(a.digitalAddress)})` : ''}</div>
              </div>
              <button style="color:var(--error); font-size:12px; font-weight:600;" onclick="removeAddress(${a.id})">Delete</button>
            </div>
          `).join('')}
        </div>
      `}

      <div style="font-size:15px; font-weight:700; color:var(--dark); margin-bottom:10px;">Add New Address</div>
      <div class="form-group">
        <input class="input" id="na-label" placeholder="Label (e.g. Home, Office)" value="Home">
      </div>
      <div class="form-group">
        <input class="input" id="na-name" placeholder="Recipient Full Name" value="${escapeHtml(Store.getUser()?.firstName || '')} ${escapeHtml(Store.getUser()?.lastName || '')}">
      </div>
      <div class="form-group">
        <input class="input" id="na-phone" placeholder="Phone Number" value="${escapeHtml(Store.getUser()?.phone || '')}">
      </div>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;" class="form-group">
        <input class="input" id="na-region" placeholder="Region" value="Greater Accra">
        <input class="input" id="na-city" placeholder="City / Area">
      </div>
      <div class="form-group">
        <input class="input" id="na-gps" placeholder="GhanaPost GPS (Optional)">
      </div>
      <button class="btn btn-primary btn-full" onclick="createAddress()">Save Address</button>
    </div>
  `;
  showBottomSheet('profile-sheet');
}

async function createAddress() {
  try {
    const res = await Api.saveAddress({
      label: document.getElementById('na-label').value,
      fullName: document.getElementById('na-name').value,
      phone: document.getElementById('na-phone').value,
      region: document.getElementById('na-region').value,
      city: document.getElementById('na-city').value,
      digitalAddress: document.getElementById('na-gps').value,
      isDefault: true,
    });
    Store.setAddresses(res.addresses);
    Toast.show('Address saved!', 'success');
    showAddressBook();
    renderProfilePage();
  } catch (err) {
    Toast.show(err.message, 'error');
  }
}

async function removeAddress(id) {
  try {
    const res = await Api.deleteAddress(id);
    Store.setAddresses(res.addresses);
    Toast.show('Address removed', 'info');
    showAddressBook();
    renderProfilePage();
  } catch (err) {
    Toast.show(err.message, 'error');
  }
}

async function handleLogout() {
  if (confirm('Are you sure you want to sign out?')) {
    await Api.logout().catch(() => {});
    Store.logout();
    Toast.show('Signed out successfully', 'info');
    Router.navigate('home');
  }
}

function toggleDarkMode() {
  darkMode = !darkMode;
  document.documentElement.style.setProperty('--white', darkMode ? '#1A1A1A' : '#FFFFFF');
  document.documentElement.style.setProperty('--dark', darkMode ? '#F9FAFB' : '#1A1A1A');
  document.documentElement.style.setProperty('--grey-1', darkMode ? '#E5E7EB' : '#4A4A4A');
  document.documentElement.style.setProperty('--grey-2', darkMode ? '#9CA3AF' : '#7A7A7A');
  document.documentElement.style.setProperty('--grey-5', darkMode ? '#2C2C2C' : '#F2F2F2');
  Toast.show(darkMode ? 'Dark mode enabled' : 'Light mode enabled', 'info');
  renderProfilePage();
}

Router.register('profile', renderProfilePage);
