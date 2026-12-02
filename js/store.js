// ===========================
// ELECTROHUB - STATE MANAGEMENT
// ===========================

const Store = (() => {
  let state = {
    cart: [],
    wishlist: [],
    compareList: [],
    user: null,
    orders: [],
    addresses: [],
    promo: null, // { code, discountPct, discountAmount }
    recentSearches: ['MacBook Pro', 'iPhone 15', 'Samsung Galaxy', 'AirPods'],
    storefrontConfig: {
      banners: [],
      settings: {
        storeName: 'ElectroHub',
        announcement: 'Nationwide Delivery in Ghana · Free Shipping Over ₵1,000 · Pay via MoMo, Card or Cash',
        phone: '+233 30 200 0000',
        whatsapp: '233302000000',
        address: 'Osu Oxford St, Accra',
        freeDeliveryMin: '1000',
        deliveryFee: '50',
        expressFee: '80',
      },
    },
    currentPage: 'home',
    searchQuery: '',
    activeCategory: 'all',
  };

  function init() {
    try {
      const saved = localStorage.getItem('electrohub_state');
      if (saved) {
        const parsed = JSON.parse(saved);
        state.cart = parsed.cart || [];
        state.wishlist = parsed.wishlist || [];
        state.compareList = parsed.compareList || [];
        state.user = parsed.user || null;
        state.orders = parsed.orders || [];
        state.promo = parsed.promo || null;
        if (Array.isArray(parsed.recentSearches) && parsed.recentSearches.length) {
          state.recentSearches = parsed.recentSearches;
        }
      }
    } catch (e) {
      console.warn('Could not load saved state:', e);
    }
    updateAllBadges();
  }

  function persist() {
    try {
      localStorage.setItem(
        'electrohub_state',
        JSON.stringify({
          cart: state.cart,
          wishlist: state.wishlist,
          compareList: state.compareList,
          user: state.user,
          orders: state.orders,
          promo: state.promo,
          recentSearches: state.recentSearches,
        })
      );
    } catch (e) {
      console.warn('Could not save state:', e);
    }
  }

  async function syncFromServer() {
    try {
      const cfg = await Api.getStorefrontConfig();
      if (cfg && (Array.isArray(cfg.banners) || cfg.settings)) {
        state.storefrontConfig = {
          banners: cfg.banners || [],
          settings: { ...state.storefrontConfig.settings, ...(cfg.settings || {}) },
        };
        applyStorefrontBranding();
      }
    } catch {
      // keep default storefront config
    }

    try {
      const { products } = await Api.getProducts();
      setProducts(products);
      // Re-sync cart item prices/stock/images against live DB catalog
      state.cart = state.cart
        .map(item => {
          const live = getProductById(item.id);
          if (!live) return item;
          return {
            ...item,
            name: live.name,
            price: live.price,
            category: live.category,
            imageUrl: live.imageUrl,
            stock: live.stock,
            qty: live.stock > 0 ? Math.min(item.qty, live.stock) : item.qty,
          };
        });
    } catch (err) {
      console.warn('Using offline catalog cache:', err.message);
    }

    try {
      const { user } = await Api.getMe();
      state.user = user;
      if (user) {
        const [{ orders }, { addresses }] = await Promise.all([
          Api.getOrders().catch(() => ({ orders: state.orders })),
          Api.getAddresses().catch(() => ({ addresses: [] })),
        ]);
        state.orders = orders || [];
        state.addresses = addresses || [];
      }
    } catch (err) {
      console.warn('Auth sync skipped:', err.message);
    }

    persist();
    updateAllBadges();
  }

  // ===== CART =====
  function getCart() { return state.cart; }

  function getCartCount() {
    return state.cart.reduce((sum, item) => sum + item.qty, 0);
  }

  function getCartTotal() {
    return state.cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  }

  function addToCart(productId, qty = 1, color = null) {
    const product = getProductById(productId);
    if (!product) return false;
    if (product.stock <= 0) {
      Toast.show('Sorry, this item is out of stock', 'error');
      return false;
    }

    const selectedColor = color || (product.colors && product.colors[0]) || null;
    const existing = state.cart.find(i => i.id === product.id && i.color === selectedColor);

    if (existing) {
      if (existing.qty >= product.stock) {
        Toast.show(`Max available stock (${product.stock}) reached`, 'info');
        return false;
      }
      existing.qty = Math.min(existing.qty + qty, product.stock);
    } else {
      state.cart.push({
        id: product.id,
        name: product.name,
        category: product.category,
        imageUrl: product.imageUrl || '',
        price: product.price,
        color: selectedColor,
        qty: Math.min(qty, product.stock),
        stock: product.stock,
      });
    }
    persist();
    updateAllBadges();
    return true;
  }

  function removeFromCart(productId, color) {
    state.cart = state.cart.filter(i => !(i.id === Number(productId) && (i.color || null) === (color || null)));
    if (state.cart.length === 0) state.promo = null;
    persist();
    updateAllBadges();
  }

  function updateCartQty(productId, color, qty) {
    const item = state.cart.find(i => i.id === Number(productId) && (i.color || null) === (color || null));
    if (item) {
      if (qty <= 0) {
        removeFromCart(productId, color);
      } else {
        item.qty = Math.min(qty, item.stock);
        persist();
        updateAllBadges();
      }
    }
  }

  function clearCart() {
    state.cart = [];
    state.promo = null;
    persist();
    updateAllBadges();
  }

  // ===== PROMO =====
  function getPromo() { return state.promo; }

  function setPromo(promo) {
    state.promo = promo;
    persist();
  }

  function clearPromo() {
    state.promo = null;
    persist();
  }

  function getDiscountAmount() {
    if (!state.promo) return 0;
    const subtotal = getCartTotal();
    return Math.round((subtotal * state.promo.discountPct) / 100);
  }

  // ===== WISHLIST =====
  function getWishlist() { return state.wishlist; }
  function getWishlistCount() { return state.wishlist.length; }
  function isInWishlist(productId) { return state.wishlist.includes(Number(productId)); }

  function toggleWishlist(productId) {
    const id = Number(productId);
    if (isInWishlist(id)) {
      state.wishlist = state.wishlist.filter(x => x !== id);
      persist();
      updateAllBadges();
      return false;
    }
    state.wishlist.push(id);
    persist();
    updateAllBadges();
    return true;
  }

  // ===== COMPARE =====
  function getCompareList() { return state.compareList; }
  function isInCompare(productId) { return state.compareList.includes(Number(productId)); }

  function toggleCompare(productId) {
    const id = Number(productId);
    if (isInCompare(id)) {
      state.compareList = state.compareList.filter(x => x !== id);
      persist();
      return false;
    }
    if (state.compareList.length >= 3) {
      Toast.show('You can compare up to 3 products', 'error');
      return null;
    }
    state.compareList.push(id);
    persist();
    return true;
  }

  function clearCompare() {
    state.compareList = [];
    persist();
  }

  // ===== USER / AUTH =====
  function getUser() { return state.user; }
  function isLoggedIn() { return state.user !== null; }
  function isAdmin() { return state.user?.role === 'admin'; }

  function login(userData) {
    state.user = userData;
    persist();
  }

  function updateUser(userData) {
    state.user = userData;
    persist();
  }

  function logout() {
    state.user = null;
    state.orders = [];
    state.addresses = [];
    persist();
  }

  // ===== ADDRESSES =====
  function getAddresses() { return state.addresses; }
  function setAddresses(list) {
    state.addresses = Array.isArray(list) ? list : [];
  }

  // ===== ORDERS =====
  function getOrders() { return state.orders; }
  function setOrders(list) {
    state.orders = Array.isArray(list) ? list : [];
    persist();
  }
  function upsertOrder(order) {
    if (!order) return;
    const idx = state.orders.findIndex(o => o.id === order.id);
    if (idx > -1) state.orders[idx] = order;
    else state.orders.unshift(order);
    persist();
  }

  // ===== RECENT SEARCHES =====
  function getRecentSearches() { return state.recentSearches; }
  function addRecentSearch(term) {
    const clean = String(term || '').trim();
    if (!clean) return;
    state.recentSearches = [clean, ...state.recentSearches.filter(s => s.toLowerCase() !== clean.toLowerCase())].slice(0, 6);
    persist();
  }
  function removeRecentSearch(term) {
    state.recentSearches = state.recentSearches.filter(s => s !== term);
    persist();
  }

  function applyStorefrontBranding() {
    const s = state.storefrontConfig.settings || {};
    const waLink = document.querySelector('#chat-widget a[href*="wa.me"]');
    if (waLink && s.whatsapp) {
      const digits = String(s.whatsapp).replace(/\D/g, '');
      waLink.href = `https://wa.me/${digits}?text=Hello%20${encodeURIComponent(s.storeName || 'ElectroHub')}!%20I%20need%20help%20with%20a%20product.`;
    }
    const footerPhone = document.getElementById('footer-phone');
    if (footerPhone && s.phone) footerPhone.textContent = s.phone;
    const footerAddr = document.getElementById('footer-address');
    if (footerAddr && s.address) footerAddr.textContent = s.address;
  }

  function getStorefrontConfig() { return state.storefrontConfig; }

  // ===== NAVIGATION STATE =====
  function getCurrentPage() { return state.currentPage; }
  function setCurrentPage(page) { state.currentPage = page; }

  function getSearchQuery() { return state.searchQuery; }
  function setSearchQuery(q) { state.searchQuery = q; }

  function getActiveCategory() { return state.activeCategory; }
  function setActiveCategory(cat) { state.activeCategory = cat; }

  // ===== UI UPDATES =====
  function updateAllBadges() {
    const cartCount = getCartCount();
    document.querySelectorAll('.cart-count').forEach(el => {
      el.textContent = cartCount;
      el.style.display = cartCount > 0 ? 'flex' : 'none';
    });

    const wishCount = getWishlistCount();
    document.querySelectorAll('.wish-count').forEach(el => {
      el.textContent = wishCount;
      el.style.display = wishCount > 0 ? 'flex' : 'none';
    });

    const accBtn = document.getElementById('desktop-account-btn');
    if (accBtn) {
      accBtn.textContent = state.user ? `${state.user.firstName}` : 'Sign In';
    }
    const admBtn = document.getElementById('desktop-admin-btn');
    if (admBtn) {
      admBtn.style.display = state.user?.role === 'admin' ? 'inline-flex' : 'none';
    }
  }

  return {
    init,
    syncFromServer,
    getCart, getCartCount, getCartTotal, addToCart, removeFromCart, updateCartQty, clearCart,
    getPromo, setPromo, clearPromo, getDiscountAmount,
    getWishlist, getWishlistCount, isInWishlist, toggleWishlist,
    getCompareList, isInCompare, toggleCompare, clearCompare,
    getUser, isLoggedIn, isAdmin, login, updateUser, logout,
    getAddresses, setAddresses,
    getOrders, setOrders, upsertOrder,
    getRecentSearches, addRecentSearch, removeRecentSearch,
    getCurrentPage, setCurrentPage,
    getStorefrontConfig,
    getSearchQuery, setSearchQuery,
    getActiveCategory, setActiveCategory,
    updateAllBadges,
  };
})();
