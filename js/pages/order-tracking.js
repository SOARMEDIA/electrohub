// ===========================
// ORDER TRACKING PAGE
// ===========================

async function renderOrderTrackingPage(data = {}) {
  const { orderId } = data;
  let order = null;

  if (orderId) {
    order = Store.getOrders().find(o => o.id === orderId) || null;
    try {
      const res = await Api.getOrder(orderId);
      if (res.order) {
        order = res.order;
        Store.upsertOrder(order);
      }
    } catch {
      // fallback to local
    }
  } else {
    const orders = Store.getOrders();
    order = orders[0] || null;
  }

  if (!order) {
    document.getElementById('page-tracking').innerHTML = `
      <div class="page-header">
        <button class="back-btn" onclick="Router.back('home')">←</button>
        <span class="page-header__title">Track Order</span>
      </div>
      <div style="padding:24px 16px;">
        <div style="font-size:18px; font-weight:800; color:var(--dark); margin-bottom:8px;">Find Your Order</div>
        <p style="font-size:13px; color:var(--grey-2); margin-bottom:16px;">Enter your ElectroHub Order ID (for example <strong>EH100240</strong>) to view live delivery status.</p>
        <div style="display:flex; gap:8px;">
          <input class="input" id="track-lookup-input" placeholder="e.g. EH100240">
          <button class="btn btn-primary" onclick="lookupOrderById()">Track</button>
        </div>
      </div>
    `;
    return;
  }

  const steps = [
    { id: 'placed', label: 'Order Placed', icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>`, desc: 'Your order has been received' },
    { id: 'confirmed', label: 'Payment Confirmed', icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>`, desc: `${order.paymentStatus} · Ref ${order.paymentReference || 'N/A'}` },
    { id: 'packed', label: 'Order Packed', icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>`, desc: 'Quality checked and packed for dispatch' },
    { id: 'shipped', label: 'Out for Delivery', icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>`, desc: 'Courier is en route to your address' },
    { id: 'delivered', label: 'Delivered', icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>`, desc: 'Package handed over to recipient' },
  ];

  const statusMap = { Processing: 0, Confirmed: 1, Packed: 2, Shipped: 3, Delivered: 4 };
  const isCancelled = order.status === 'Cancelled';
  const currentStep = statusMap[order.status] ?? 0;

  document.getElementById('page-tracking').innerHTML = `
    <div class="page-header">
      <button class="back-btn" onclick="Router.back('profile')">←</button>
      <span class="page-header__title">Track Order</span>
      <button style="font-size:13px; color:var(--primary); font-weight:600;" onclick="renderOrderTrackingPage({orderId: '${escapeHtml(order.id)}'})">Refresh</button>
    </div>

    <!-- QUICK ORDER LOOKUP -->
    <div style="padding:12px 16px 0; display:flex; gap:8px;">
      <input class="input" id="track-lookup-input" placeholder="Look up another Order ID..." style="padding:8px 12px;">
      <button class="btn btn-outline btn-sm" onclick="lookupOrderById()">Find</button>
    </div>

    <!-- ORDER INFO CARD -->
    <div style="margin:16px; padding:16px; background:var(--grey-5); border-radius:var(--radius-lg);">
      <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:12px;">
        <div>
          <div style="font-size:13px; color:var(--grey-2);">Order ID</div>
          <div style="font-size:16px; font-weight:800; color:var(--dark);">#${escapeHtml(order.id)}</div>
        </div>
        <span style="
          font-size:12px; font-weight:700;
          background:${isCancelled ? 'var(--error)' : order.status === 'Delivered' ? 'var(--success)' : 'var(--primary)'};
          color:white; padding:4px 12px; border-radius:20px;">${escapeHtml(order.status)}</span>
      </div>
      <div style="display:flex; gap:16px; font-size:13px; flex-wrap:wrap;">
        <div><span style="color:var(--grey-2);">Date: </span><span style="font-weight:600; color:var(--dark);">${escapeHtml(order.date)}</span></div>
        <div><span style="color:var(--grey-2);">Total: </span><span style="font-weight:700; color:var(--primary);">${formatPrice(order.total)}</span></div>
        <div><span style="color:var(--grey-2);">Items: </span><span style="font-weight:600; color:var(--dark);">${order.items.length}</span></div>
      </div>
    </div>

    <!-- TRACKING TIMELINE -->
    <div style="padding:0 16px 16px;">
      <div style="font-size:17px; font-weight:700; color:var(--dark); margin-bottom:20px;">Tracking Timeline</div>
      ${isCancelled ? `
        <div style="padding:16px; background:#FEE2E2; color:#991B1B; border-radius:var(--radius-md); font-size:14px; font-weight:600;">
          This order was cancelled and item stock has been restored.
        </div>
      ` : `
        <div style="position:relative;">
          <div style="
            position:absolute; left:20px; top:24px;
            width:2px; bottom:24px;
            background:linear-gradient(to bottom, var(--primary) ${(currentStep / (steps.length - 1)) * 100}%, var(--grey-4) ${(currentStep / (steps.length - 1)) * 100}%);"></div>
          ${steps.map((step, i) => {
            const done = i <= currentStep;
            const active = i === currentStep;
            return `
              <div style="display:flex; gap:16px; margin-bottom:${i < steps.length - 1 ? '28px' : '0'}; position:relative;">
                <div style="
                  width:40px; height:40px; border-radius:50%; flex-shrink:0;
                  background:${done ? 'var(--primary)' : 'var(--grey-4)'};
                  color:white; display:flex; align-items:center; justify-content:center;
                  z-index:1; box-shadow:${active ? '0 0 0 4px rgba(255,107,0,0.2)' : 'none'};">
                  ${done ? step.icon : ''}
                </div>
                <div style="flex:1; padding-top:6px;">
                  <div style="display:flex; align-items:center; gap:8px;">
                    <span style="font-size:14px; font-weight:${done ? '700' : '500'}; color:${done ? 'var(--dark)' : 'var(--grey-3)'};">${step.label}</span>
                    ${active ? '<span style="font-size:10px; background:var(--primary); color:white; padding:2px 6px; border-radius:10px; font-weight:700;">NOW</span>' : ''}
                  </div>
                  <div style="font-size:12px; color:${done ? 'var(--grey-2)' : 'var(--grey-3)'}; margin-top:2px;">${escapeHtml(step.desc)}</div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `}
    </div>

    <!-- ORDERED ITEMS -->
    <div style="padding:16px;">
      <div style="font-size:17px; font-weight:700; color:var(--dark); margin-bottom:16px;">Items in Order</div>
      <div style="display:flex; flex-direction:column; gap:12px;">
        ${order.items.map(item => `
          <div style="display:flex; align-items:center; gap:12px; padding:12px; background:var(--grey-5); border-radius:var(--radius-md);">
            <div style="width:44px; height:44px; flex-shrink:0;">${renderProductVisual(item)}</div>
            <div style="flex:1; min-width:0;">
              <div style="font-size:14px; font-weight:600; color:var(--dark);">${escapeHtml(item.name)}</div>
              ${item.color ? `<div style="font-size:12px; color:var(--grey-2);">${escapeHtml(item.color)}</div>` : ''}
              <div style="font-size:13px; color:var(--grey-2);">Qty: ${item.qty}</div>
            </div>
            <span style="font-size:14px; font-weight:700; color:var(--primary);">${formatPrice(item.price * item.qty)}</span>
          </div>
        `).join('')}
      </div>
    </div>

    <!-- DELIVERY ADDRESS -->
    <div style="margin:0 16px 16px;">
      <div style="font-size:17px; font-weight:700; color:var(--dark); margin-bottom:12px;">Delivery Details</div>
      <div style="padding:14px; background:var(--grey-5); border-radius:var(--radius-md);">
        <div style="font-size:14px; font-weight:600; color:var(--dark);">${escapeHtml(order.customerName || 'Customer')}</div>
        <div style="font-size:13px; color:var(--grey-2); margin-top:2px; line-height:1.6;">${escapeHtml(order.address)}</div>
        <div style="font-size:13px; color:var(--grey-2);">${escapeHtml(order.customerPhone || '')}</div>
      </div>
    </div>

    <!-- ACTIONS -->
    <div style="padding:16px; display:flex; flex-direction:column; gap:10px;">
      <button class="btn btn-outline btn-full" onclick="window.print()">
        Print / Save Receipt
      </button>
      ${order.status === 'Processing' ? `
        <button class="btn btn-outline btn-full" style="border-color:var(--error); color:var(--error);" onclick="cancelCurrentOrder('${escapeHtml(order.id)}')">
          Cancel Order
        </button>
      ` : ''}
      <button class="btn btn-ghost btn-full" onclick="openSupportModal('${escapeHtml(order.id)}', 'Order #${escapeHtml(order.id)} Inquiry')">
        Contact Support
      </button>
      <button class="btn btn-ghost btn-full" onclick="openSupportModal('${escapeHtml(order.id)}', 'Return / Refund Request for #${escapeHtml(order.id)}')">
        Request Return / Refund
      </button>
      <button class="btn btn-ghost btn-full" onclick="shareOrder('${escapeHtml(order.id)}')">
        Share Tracking Link
      </button>
    </div>

    <div style="height:16px;"></div>
  `;
}

function lookupOrderById() {
  const id = document.getElementById('track-lookup-input')?.value?.trim();
  if (!id) {
    Toast.show('Enter an Order ID', 'error');
    return;
  }
  renderOrderTrackingPage({ orderId: id });
}

async function cancelCurrentOrder(orderId) {
  if (!confirm(`Cancel order #${orderId}? Stock will be restored.`)) return;
  try {
    const { order } = await Api.cancelOrder(orderId);
    Store.upsertOrder(order);
    await Store.syncFromServer();
    Toast.show('Order cancelled', 'info');
    renderOrderTrackingPage({ orderId: order.id });
  } catch (err) {
    Toast.show(err.message, 'error');
  }
}

function shareOrder(orderId) {
  if (navigator.share) {
    navigator.share({
      title: 'ElectroHub Order',
      text: `Track my ElectroHub order #${orderId}`,
      url: window.location.href,
    }).catch(() => {});
  } else {
    navigator.clipboard?.writeText(orderId).catch(() => {});
    Toast.show(`Order ID #${orderId} copied!`, 'info');
  }
}

Router.register('tracking', renderOrderTrackingPage);
