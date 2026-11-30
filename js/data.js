// ===========================
// ELECTROHUB - CATALOG & HELPERS
// ===========================

const CURRENCY = '₵';

const CATEGORY_ICONS = {
  all: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>`,
  phones: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="2" width="14" height="20" rx="2" ry="2"/><line x1="12" y1="18" x2="12.01" y2="18" stroke-width="2.5"/></svg>`,
  laptops: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="2" y1="20" x2="22" y2="20"/></svg>`,
  tablets: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="2" width="16" height="20" rx="2" ry="2"/><line x1="12" y1="18" x2="12.01" y2="18" stroke-width="2.5"/></svg>`,
  tvs: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="4" width="20" height="13" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>`,
  fridges: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="2" width="14" height="20" rx="2"/><line x1="5" y1="10" x2="19" y2="10"/><line x1="15" y1="6" x2="15" y2="8"/><line x1="15" y1="13" x2="15" y2="16"/></svg>`,
  ac: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="5" width="20" height="9" rx="2"/><line x1="6" y1="10" x2="18" y2="10"/><path d="M7 17c0 1.5-1 2.5-1 3.5M12 17c0 1.5-1 2.5-1 3.5M17 17c0 1.5-1 2.5-1 3.5"/></svg>`,
  accessories: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg>`,
};

const CATEGORIES = [
  { id: 'all', label: 'All', icon: CATEGORY_ICONS.all },
  { id: 'phones', label: 'Phones', icon: CATEGORY_ICONS.phones },
  { id: 'laptops', label: 'Laptops', icon: CATEGORY_ICONS.laptops },
  { id: 'tablets', label: 'Tablets', icon: CATEGORY_ICONS.tablets },
  { id: 'tvs', label: 'TVs', icon: CATEGORY_ICONS.tvs },
  { id: 'fridges', label: 'Fridges', icon: CATEGORY_ICONS.fridges },
  { id: 'ac', label: 'Air Conditioners', icon: CATEGORY_ICONS.ac },
  { id: 'accessories', label: 'Accessories', icon: CATEGORY_ICONS.accessories },
];

// Initial fallback catalog (overwritten by live /api/products on boot)
let PRODUCTS = [
  {
    id: 1,
    name: 'MacBook Pro 14"',
    brand: 'Apple',
    category: 'laptops',
    price: 12999,
    oldPrice: 14999,
    rating: 4.9,
    reviews: 234,
    badge: 'Hot',
    stock: 5,
    colors: ['Space Grey', 'Silver'],
    specs: {
      Processor: 'Apple M3 Pro',
      RAM: '18GB Unified',
      Storage: '512GB SSD',
      Display: '14.2" Liquid Retina XDR',
      Battery: 'Up to 18 hours',
      OS: 'macOS Sonoma',
    },
    description:
      'The MacBook Pro 14" features the powerful M3 Pro chip, delivering exceptional performance for professionals.',
    imageUrl: '/assets/products/macbook-pro-14.svg',
    featured: true,
  },
  {
    id: 5,
    name: 'iPhone 15 Pro Max',
    brand: 'Apple',
    category: 'phones',
    price: 8999,
    oldPrice: 9999,
    rating: 4.9,
    reviews: 1024,
    badge: 'Hot',
    stock: 10,
    colors: ['Titanium', 'Black Titanium', 'White Titanium', 'Blue Titanium'],
    specs: {
      Chip: 'A17 Pro',
      Display: '6.7" Super Retina XDR',
      Camera: '48MP Main + 12MP Ultra Wide + 12MP Telephoto',
      Battery: '4441mAh',
      Storage: '256GB',
      OS: 'iOS 17',
    },
    description:
      'The iPhone 15 Pro Max features the revolutionary A17 Pro chip, a titanium design, and a pro camera system.',
    imageUrl: '/assets/products/iphone-15-pro-max.svg',
    featured: true,
  },
];

const REVIEWS_DATA = {};

const DEFAULT_REVIEWS = [
  { id: 1, user: 'John A.', rating: 5, date: '1 week ago', text: 'Excellent product! Exceeded my expectations. Highly recommend.' },
  { id: 2, user: 'Mary B.', rating: 4, date: '2 weeks ago', text: 'Very good quality. Delivery was fast. Will shop here again.' },
];

function setProducts(list) {
  if (Array.isArray(list) && list.length) {
    PRODUCTS = list;
  }
}

function getProductReviews(productId) {
  const product = getProductById(productId);
  if (product && Array.isArray(product.reviewList) && product.reviewList.length) {
    return product.reviewList;
  }
  return REVIEWS_DATA[productId] || DEFAULT_REVIEWS;
}

function formatPrice(amount) {
  return `${CURRENCY}${Number(amount || 0).toLocaleString('en-GH')}`;
}

function getProductById(id) {
  return PRODUCTS.find(p => p.id === Number(id));
}

function getProductsByCategory(category) {
  if (category === 'all') return PRODUCTS;
  return PRODUCTS.filter(p => p.category === category);
}

function getFeaturedProducts() {
  return PRODUCTS.filter(p => p.featured);
}

function searchProducts(query) {
  const q = query.toLowerCase();
  return PRODUCTS.filter(
    p =>
      p.name.toLowerCase().includes(q) ||
      (p.brand && p.brand.toLowerCase().includes(q)) ||
      p.category.toLowerCase().includes(q) ||
      Object.values(p.specs || {}).some(v => String(v).toLowerCase().includes(q))
  );
}

function renderProductVisual(product, size = '100%') {
  if (product && product.imageUrl) {
    return `<img src="${escapeHtml(product.imageUrl)}" alt="${escapeHtml(product.name)}" style="width:${size}; height:${size}; object-fit:contain;" loading="lazy">`;
  }
  const cat = product?.category || 'accessories';
  return CATEGORY_ICONS[cat] || CATEGORY_ICONS.accessories;
}
