// ===========================
// ELECTROHUB - API CLIENT
// ===========================

const Api = (() => {
  async function request(path, options = {}) {
    const res = await fetch(path, {
      credentials: 'same-origin',
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
      ...options,
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || `Request failed (${res.status})`);
    }
    return data;
  }

  return {
    getProducts: (params = {}) => {
      const qs = new URLSearchParams(params).toString();
      return request(`/api/products${qs ? '?' + qs : ''}`);
    },
    getStorefrontConfig: () => request('/api/storefront'),
    getProduct: (id) => request(`/api/products/${id}`),
    submitReview: (id, payload) =>
      request(`/api/products/${id}/reviews`, { method: 'POST', body: JSON.stringify(payload) }),

    register: (payload) =>
      request('/api/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
    login: (payload) =>
      request('/api/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
    logout: () => request('/api/auth/logout', { method: 'POST' }),
    getMe: () => request('/api/auth/me'),
    updateMe: (payload) =>
      request('/api/auth/me', { method: 'PUT', body: JSON.stringify(payload) }),

    getAddresses: () => request('/api/addresses'),
    saveAddress: (payload) =>
      request('/api/addresses', { method: 'POST', body: JSON.stringify(payload) }),
    deleteAddress: (id) => request(`/api/addresses/${id}`, { method: 'DELETE' }),

    validatePromo: (code, subtotal) =>
      request('/api/promos/validate', { method: 'POST', body: JSON.stringify({ code, subtotal }) }),

    getPaymentConfig: () => request('/api/payments/config'),

    placeOrder: (payload) =>
      request('/api/orders', { method: 'POST', body: JSON.stringify(payload) }),
    getOrders: () => request('/api/orders'),
    getOrder: (id) => request(`/api/orders/${encodeURIComponent(id)}`),
    cancelOrder: (id) =>
      request(`/api/orders/${encodeURIComponent(id)}/cancel`, { method: 'POST' }),

    getSupportTickets: () => request('/api/support'),
    createSupportTicket: (payload) =>
      request('/api/support', { method: 'POST', body: JSON.stringify(payload) }),

    getAdminSummary: () => request('/api/admin/summary'),
    createProduct: (payload) =>
      request('/api/admin/products', { method: 'POST', body: JSON.stringify(payload) }),
    updateProduct: (id, payload) =>
      request(`/api/admin/products/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
    deleteProduct: (id) => request(`/api/admin/products/${id}`, { method: 'DELETE' }),
    updateOrderStatus: (id, status) =>
      request(`/api/admin/orders/${encodeURIComponent(id)}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }),
    createPromo: (payload) =>
      request('/api/admin/promos', { method: 'POST', body: JSON.stringify(payload) }),
    togglePromo: (code) =>
      request(`/api/admin/promos/${encodeURIComponent(code)}/toggle`, { method: 'PATCH' }),
    replySupportTicket: (id, payload) =>
      request(`/api/admin/support/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
    uploadImage: (filename, dataUrl) =>
      request('/api/admin/upload', { method: 'POST', body: JSON.stringify({ filename, dataUrl }) }),
    getMediaLibrary: () => request('/api/admin/media'),
    deleteMediaFile: (name) => request(`/api/admin/media/${encodeURIComponent(name)}`, { method: 'DELETE' }),
    saveBanner: (id, payload) =>
      id
        ? request(`/api/admin/banners/${id}`, { method: 'PUT', body: JSON.stringify(payload) })
        : request('/api/admin/banners', { method: 'POST', body: JSON.stringify(payload) }),
    deleteBanner: (id) => request(`/api/admin/banners/${id}`, { method: 'DELETE' }),
    updateStoreSettings: (payload) =>
      request('/api/admin/settings', { method: 'PUT', body: JSON.stringify(payload) }),
  };
})();
