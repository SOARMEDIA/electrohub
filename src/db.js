const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { DatabaseSync } = require('node:sqlite');

const SEED_PRODUCTS = [
  {
    id: 1,
    name: 'MacBook Pro 14"',
    brand: 'Apple',
    category: 'laptops',
    price: 12999,
    oldPrice: 14999,
    rating: 4.9,
    reviewsCount: 234,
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
      'The MacBook Pro 14" features the powerful M3 Pro chip, delivering exceptional performance for professionals. With its stunning Liquid Retina XDR display and all-day battery life, it\'s the ultimate laptop for creative work.',
    imageUrl: '/assets/products/macbook-pro-14.svg',
    featured: true,
  },
  {
    id: 2,
    name: 'Dell XPS 15',
    brand: 'Dell',
    category: 'laptops',
    price: 9499,
    oldPrice: null,
    rating: 4.7,
    reviewsCount: 189,
    badge: 'New',
    stock: 8,
    colors: ['Platinum Silver', 'Frost'],
    specs: {
      Processor: 'Intel Core i7-13700H',
      RAM: '16GB DDR5',
      Storage: '1TB NVMe SSD',
      Display: '15.6" OLED Touch',
      Battery: 'Up to 13 hours',
      OS: 'Windows 11 Pro',
    },
    description:
      'The Dell XPS 15 combines stunning OLED display technology with powerful Intel processing, making it ideal for content creators and professionals who need performance on the go.',
    imageUrl: '/assets/products/dell-xps-15.svg',
    featured: true,
  },
  {
    id: 3,
    name: 'HP Pavilion 15',
    brand: 'HP',
    category: 'laptops',
    price: 4299,
    oldPrice: 4999,
    rating: 4.4,
    reviewsCount: 312,
    badge: 'Sale',
    stock: 15,
    colors: ['Natural Silver', 'Warm Gold'],
    specs: {
      Processor: 'AMD Ryzen 5 7530U',
      RAM: '8GB DDR4',
      Storage: '512GB SSD',
      Display: '15.6" FHD IPS',
      Battery: 'Up to 10 hours',
      OS: 'Windows 11 Home',
    },
    description:
      'Great everyday performance at an affordable price. The HP Pavilion 15 is perfect for students and home users who need a reliable laptop for daily tasks.',
    imageUrl: '/assets/products/hp-pavilion-15.svg',
    featured: false,
  },
  {
    id: 4,
    name: 'Lenovo ThinkPad X1',
    brand: 'Lenovo',
    category: 'laptops',
    price: 11299,
    oldPrice: null,
    rating: 4.8,
    reviewsCount: 156,
    badge: null,
    stock: 6,
    colors: ['Black'],
    specs: {
      Processor: 'Intel Core i7-1365U',
      RAM: '32GB LPDDR5',
      Storage: '1TB SSD',
      Display: '14" 2.8K OLED',
      Battery: 'Up to 15 hours',
      OS: 'Windows 11 Pro',
    },
    description:
      'Built for business professionals, the ThinkPad X1 Carbon offers legendary durability, top-tier security features, and outstanding performance in an ultra-thin design.',
    imageUrl: '/assets/products/lenovo-thinkpad-x1.svg',
    featured: false,
  },
  {
    id: 5,
    name: 'iPhone 15 Pro Max',
    brand: 'Apple',
    category: 'phones',
    price: 8999,
    oldPrice: 9999,
    rating: 4.9,
    reviewsCount: 1024,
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
      'The iPhone 15 Pro Max features the revolutionary A17 Pro chip, a titanium design, and the most advanced iPhone camera system ever. Experience pro-level photography and videography.',
    imageUrl: '/assets/products/iphone-15-pro-max.svg',
    featured: true,
  },
  {
    id: 6,
    name: 'Samsung Galaxy S24 Ultra',
    brand: 'Samsung',
    category: 'phones',
    price: 9299,
    oldPrice: null,
    rating: 4.8,
    reviewsCount: 876,
    badge: 'New',
    stock: 7,
    colors: ['Titanium Black', 'Titanium Gray', 'Titanium Violet', 'Titanium Yellow'],
    specs: {
      Chip: 'Snapdragon 8 Gen 3',
      Display: '6.8" Dynamic AMOLED 2X',
      Camera: '200MP Main + 12MP Ultra Wide + 50MP Telephoto',
      Battery: '5000mAh',
      Storage: '256GB',
      OS: 'Android 14, One UI 6.1',
    },
    description:
      'The Galaxy S24 Ultra redefines what a smartphone can do. With Galaxy AI, the built-in S Pen, and a 200MP camera, it\'s the ultimate Android powerhouse.',
    imageUrl: '/assets/products/samsung-galaxy-s24-ultra.svg',
    featured: true,
  },
  {
    id: 7,
    name: 'Google Pixel 8 Pro',
    brand: 'Google',
    category: 'phones',
    price: 6499,
    oldPrice: 6999,
    rating: 4.6,
    reviewsCount: 445,
    badge: 'Sale',
    stock: 12,
    colors: ['Obsidian', 'Porcelain', 'Bay'],
    specs: {
      Chip: 'Google Tensor G3',
      Display: '6.7" LTPO OLED',
      Camera: '50MP Main + 48MP Ultra Wide + 48MP Telephoto',
      Battery: '5050mAh',
      Storage: '128GB',
      OS: 'Android 14',
    },
    description:
      'Powered by Google AI and the Tensor G3 chip, the Pixel 8 Pro offers the best of Google software with exceptional computational photography capabilities.',
    imageUrl: '/assets/products/google-pixel-8-pro.svg',
    featured: false,
  },
  {
    id: 8,
    name: 'Tecno Phantom V Fold',
    brand: 'Tecno',
    category: 'phones',
    price: 6999,
    oldPrice: null,
    rating: 4.5,
    reviewsCount: 203,
    badge: 'New',
    stock: 9,
    colors: ['Dark Green', 'Galaxy Black'],
    specs: {
      Chip: 'MediaTek Dimensity 9000+',
      Display: '7.85" Foldable LTPO AMOLED',
      Camera: '50MP Main + 50MP Ultra Wide',
      Battery: '5000mAh',
      Storage: '512GB',
      OS: 'Android 13',
    },
    description:
      'Ghana\'s favourite foldable phone, the Tecno Phantom V Fold offers premium foldable experience at a fraction of the price, with a stunning large display that folds into a compact form.',
    imageUrl: '/assets/products/tecno-phantom-v-fold.svg',
    featured: false,
  },
  {
    id: 9,
    name: 'iPad Pro 12.9"',
    brand: 'Apple',
    category: 'tablets',
    price: 10499,
    oldPrice: null,
    rating: 4.9,
    reviewsCount: 567,
    badge: null,
    stock: 4,
    colors: ['Space Grey', 'Silver'],
    specs: {
      Chip: 'Apple M2',
      Display: '12.9" Liquid Retina XDR',
      Camera: '12MP Wide + 10MP Ultra Wide',
      Battery: 'Up to 10 hours',
      Storage: '256GB',
      OS: 'iPadOS 17',
    },
    description:
      'The iPad Pro 12.9" is the ultimate iPad experience with M2 chip performance, Liquid Retina XDR display, and Apple Pencil support for the most demanding creative workflows.',
    imageUrl: '/assets/products/ipad-pro-12-9.svg',
    featured: true,
  },
  {
    id: 10,
    name: 'Samsung Tab S9 FE',
    brand: 'Samsung',
    category: 'tablets',
    price: 3999,
    oldPrice: 4499,
    rating: 4.5,
    reviewsCount: 289,
    badge: 'Sale',
    stock: 11,
    colors: ['Mint', 'Gray', 'Lavender', 'Silver'],
    specs: {
      Chip: 'Samsung Exynos 1380',
      Display: '10.9" TFT LCD',
      Camera: '8MP Main + 10MP Front',
      Battery: '8000mAh',
      Storage: '128GB',
      OS: 'Android 13, One UI 5.1',
    },
    description:
      'The Samsung Galaxy Tab S9 FE brings Galaxy AI features to the Fan Edition, with S Pen included, making it the best value Android tablet on the market.',
    imageUrl: '/assets/products/samsung-tab-s9-fe.svg',
    featured: false,
  },
  {
    id: 11,
    name: 'Xiaomi Pad 6 Pro',
    brand: 'Xiaomi',
    category: 'tablets',
    price: 2899,
    oldPrice: 3299,
    rating: 4.4,
    reviewsCount: 178,
    badge: 'Sale',
    stock: 20,
    colors: ['Black', 'Gold'],
    specs: {
      Chip: 'Snapdragon 8+ Gen 1',
      Display: '11" 2.8K 144Hz',
      Camera: '50MP Main + 20MP Front',
      Battery: '8600mAh',
      Storage: '256GB',
      OS: 'Android 13, MIUI 14',
    },
    description:
      'Incredible value for money, the Xiaomi Pad 6 Pro offers a stunning 144Hz display, powerful Snapdragon chip, and premium build that rivals tablets twice its price.',
    imageUrl: '/assets/products/xiaomi-pad-6-pro.svg',
    featured: false,
  },
  {
    id: 12,
    name: 'AirPods Pro 2nd Gen',
    brand: 'Apple',
    category: 'accessories',
    price: 1899,
    oldPrice: 2199,
    rating: 4.8,
    reviewsCount: 1234,
    badge: 'Sale',
    stock: 25,
    colors: ['White'],
    specs: {
      Type: 'In-ear TWS',
      ANC: 'Adaptive Transparency',
      'Battery (Buds)': 'Up to 6 hours',
      'Battery (Case)': 'Up to 30 hours',
      Chip: 'Apple H2',
      Connectivity: 'Bluetooth 5.3',
    },
    description:
      'The best wireless earbuds for iPhone users. AirPods Pro 2nd Gen features adaptive audio, personalized spatial audio, and industry-leading noise cancellation.',
    imageUrl: '/assets/products/airpods-pro-2nd-gen.svg',
    featured: true,
  },
  {
    id: 13,
    name: 'Samsung Galaxy Buds2 Pro',
    brand: 'Samsung',
    category: 'accessories',
    price: 1299,
    oldPrice: null,
    rating: 4.6,
    reviewsCount: 445,
    badge: null,
    stock: 18,
    colors: ['Graphite', 'White', 'Bora Purple'],
    specs: {
      Type: 'In-ear TWS',
      ANC: 'Intelligent ANC',
      'Battery (Buds)': 'Up to 5 hours',
      'Battery (Case)': 'Up to 29 hours',
      Chip: 'Custom',
      Connectivity: 'Bluetooth 5.3',
    },
    description:
      'Premium audio experience for Android users. Galaxy Buds2 Pro deliver hi-fi sound with 24-bit audio, intelligent ANC, and seamless Samsung ecosystem integration.',
    imageUrl: '/assets/products/samsung-galaxy-buds2-pro.svg',
    featured: false,
  },
  {
    id: 14,
    name: 'Anker 65W GaN Charger',
    brand: 'Anker',
    category: 'accessories',
    price: 299,
    oldPrice: 399,
    rating: 4.7,
    reviewsCount: 2341,
    badge: 'Sale',
    stock: 50,
    colors: ['Black', 'White'],
    specs: {
      Type: 'GaN Wall Charger',
      'Total Power': '65W',
      Ports: '2x USB-C + 1x USB-A',
      Technology: 'PowerIQ 4.0 + GaN',
      Compatibility: 'Universal',
      Safety: 'ActiveShield 2.0',
    },
    description:
      'Charge 3 devices simultaneously with Anker\'s 65W GaN charger. With PowerIQ 4.0 technology, it delivers optimal charging speed to any device safely and efficiently.',
    imageUrl: '/assets/products/anker-65w-gan-charger.svg',
    featured: false,
  },
  {
    id: 15,
    name: 'Logitech MX Master 3S',
    brand: 'Logitech',
    category: 'accessories',
    price: 899,
    oldPrice: null,
    rating: 4.9,
    reviewsCount: 876,
    badge: 'Hot',
    stock: 15,
    colors: ['Graphite', 'Pale Grey'],
    specs: {
      Type: 'Wireless Mouse',
      DPI: '200–8000 DPI',
      Battery: 'Up to 70 days',
      Connectivity: 'Bluetooth / USB Receiver',
      Scroll: 'MagSpeed Electromagnetic',
      Buttons: '7 Programmable',
    },
    description:
      'The ultimate productivity mouse. MX Master 3S features near-silent clicks, ultra-precise scrolling, and app-specific customization across any device or OS.',
    imageUrl: '/assets/products/logitech-mx-master-3s.svg',
    featured: false,
  },
  // TVs
  {
    id: 16,
    name: 'Samsung 55" Crystal UHD 4K TV',
    brand: 'Samsung',
    category: 'tvs',
    price: 5499,
    oldPrice: 6299,
    rating: 4.8,
    reviewsCount: 318,
    badge: 'Hot',
    stock: 9,
    colors: ['Titan Gray'],
    specs: {
      Display: '55" 4K Crystal UHD (3840x2160)',
      Processor: 'Crystal Processor 4K',
      OS: 'Tizen Smart TV',
      HDR: 'HDR10+ / HLG',
      Ports: '3x HDMI, 2x USB, Wi-Fi',
    },
    description:
      'Lifelike 4K UHD picture quality with PurColor, Motion Xcelerator, and built-in Smart TV apps for movies, sports, and streaming in Ghana.',
    imageUrl: '/assets/products/samsung-55-4k-tv.svg',
    featured: true,
  },
  {
    id: 17,
    name: 'LG 65" OLED evo C3 Smart TV',
    brand: 'LG',
    category: 'tvs',
    price: 14499,
    oldPrice: 15999,
    rating: 4.9,
    reviewsCount: 142,
    badge: 'New',
    stock: 4,
    colors: ['Dark Silver'],
    specs: {
      Display: '65" Self-Lit 4K OLED 120Hz',
      Processor: 'α9 AI Processor 4K Gen6',
      Audio: 'Dolby Vision & Dolby Atmos',
      Gaming: '4x HDMI 2.1, VRR, G-Sync',
      OS: 'webOS 23',
    },
    description:
      'Infinite contrast and self-lit OLED pixels powered by the α9 AI processor, delivering cinema-grade visuals and 120Hz gaming performance.',
    imageUrl: '/assets/products/lg-65-oled-tv.svg',
    featured: true,
  },
  {
    id: 18,
    name: 'Nasco 43" Frameless Smart TV',
    brand: 'Nasco',
    category: 'tvs',
    price: 2399,
    oldPrice: 2799,
    rating: 4.5,
    reviewsCount: 512,
    badge: 'Sale',
    stock: 22,
    colors: ['Black'],
    specs: {
      Display: '43" FHD Frameless LED',
      OS: 'Android TV',
      Connectivity: 'Wi-Fi, Bluetooth, 2x HDMI, 2x USB',
      Audio: '20W Stereo Surround',
    },
    description:
      'Affordable frameless Smart TV built for everyday Ghanaian living rooms with YouTube, Netflix, and built-in digital satellite decoder.',
    imageUrl: '/assets/products/nasco-43-smart-tv.svg',
    featured: false,
  },
  // Fridges
  {
    id: 19,
    name: 'LG 635L Side-by-Side Inverter Fridge',
    brand: 'LG',
    category: 'fridges',
    price: 11899,
    oldPrice: 12999,
    rating: 4.9,
    reviewsCount: 94,
    badge: 'Hot',
    stock: 5,
    colors: ['Brushed Steel', 'Matte Black'],
    specs: {
      Capacity: '635 Litres',
      Compressor: 'Smart Inverter Linear',
      Features: 'Ice & Water Dispenser, DoorCooling+',
      Cooling: 'Total No Frost',
      Warranty: '10-Year Compressor',
    },
    description:
      'Spacious side-by-side refrigerator with DoorCooling+, Hygiene Fresh+, and an energy-saving Smart Inverter compressor built for warm climates.',
    imageUrl: '/assets/products/lg-side-by-side-fridge.svg',
    featured: true,
  },
  {
    id: 20,
    name: 'Nasco 250L Double Door Fridge',
    brand: 'Nasco',
    category: 'fridges',
    price: 3499,
    oldPrice: 3899,
    rating: 4.6,
    reviewsCount: 421,
    badge: 'Sale',
    stock: 14,
    colors: ['Silver'],
    specs: {
      Capacity: '250 Litres',
      Type: 'Top Mount Double Door',
      Defrost: 'Frost Free',
      Voltage: 'Wide Voltage Tolerance (160V–260V)',
    },
    description:
      'Reliable double-door refrigerator with wide voltage protection, tempered glass shelves, and fast freezing performance.',
    imageUrl: '/assets/products/nasco-double-door-fridge.svg',
    featured: false,
  },
  {
    id: 21,
    name: 'Samsung 384L Twin Cooling Fridge',
    brand: 'Samsung',
    category: 'fridges',
    price: 6899,
    oldPrice: null,
    rating: 4.7,
    reviewsCount: 168,
    badge: 'New',
    stock: 7,
    colors: ['Black Inox', 'Silver'],
    specs: {
      Capacity: '384 Litres',
      Technology: 'Twin Cooling Plus',
      Compressor: 'Digital Inverter',
      Features: '5 Conversion Modes, MoistFresh Zone',
    },
    description:
      'Independent fridge and freezer cooling keeps produce fresh up to 2x longer with Digital Inverter energy savings.',
    imageUrl: '/assets/products/samsung-twin-cooling-fridge.svg',
    featured: false,
  },
  // Air Conditioners
  {
    id: 22,
    name: 'Bruhm 1.5HP Split Inverter AC',
    brand: 'Bruhm',
    category: 'ac',
    price: 3899,
    oldPrice: 4399,
    rating: 4.6,
    reviewsCount: 284,
    badge: 'Sale',
    stock: 16,
    colors: ['White'],
    specs: {
      Capacity: '1.5 HP (12,000 BTU)',
      Compressor: 'Energy-Saving Inverter',
      Refrigerant: 'R410A Eco',
      Features: 'Turbo Cool, Low Voltage Start, Copper Condenser',
    },
    description:
      'Fast cooling 1.5HP split inverter air conditioner with 100% copper coils, low-noise indoor unit, and low-voltage protection.',
    imageUrl: '/assets/products/bruhm-1-5hp-ac.svg',
    featured: false,
  },
  {
    id: 23,
    name: 'LG DualCool 2.0HP Inverter AC',
    brand: 'LG',
    category: 'ac',
    price: 6799,
    oldPrice: 7499,
    rating: 4.8,
    reviewsCount: 195,
    badge: 'Hot',
    stock: 8,
    colors: ['White'],
    specs: {
      Capacity: '2.0 HP (18,000 BTU)',
      Compressor: 'Dual Inverter (70% Energy Saving)',
      Features: '40% Faster Cooling, Auto Cleaning, VoltCare',
      Warranty: '10-Year Compressor',
    },
    description:
      'LG Dual Inverter AC engineered for Ghana heat—cools up to 40% faster while saving up to 70% electricity with built-in VoltCare protection.',
    imageUrl: '/assets/products/lg-dualcool-2hp-ac.svg',
    featured: true,
  },
];

const SEED_REVIEWS = [
  { productId: 1, userName: 'Kwame A.', rating: 5, text: 'Absolutely love this MacBook! The M3 chip is incredibly fast. Best laptop I\'ve ever owned.', dateLabel: '2 days ago' },
  { productId: 1, userName: 'Ama O.', rating: 5, text: 'Display is gorgeous, battery lasts all day. Worth every pesewa!', dateLabel: '1 week ago' },
  { productId: 1, userName: 'Kofi B.', rating: 4, text: 'Great performance but pricey. If you can afford it, don\'t hesitate.', dateLabel: '2 weeks ago' },
  { productId: 5, userName: 'Abena M.', rating: 5, text: 'The camera is insane! ProRes video looks so professional. Titanium build feels premium.', dateLabel: '3 days ago' },
  { productId: 5, userName: 'Yaw K.', rating: 5, text: 'Best iPhone ever made. Dynamic Island is very useful and the battery is much better.', dateLabel: '5 days ago' },
  { productId: 5, userName: 'Efua A.', rating: 4, text: 'Excellent phone, only wish it had a bigger battery, but performance is top notch.', dateLabel: '1 week ago' },
];

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  const [salt, originalHash] = String(stored || '').split(':');
  if (!salt || !originalHash) return false;
  const candidate = crypto.scryptSync(password, salt, 64);
  const original = Buffer.from(originalHash, 'hex');
  if (candidate.length !== original.length) return false;
  return crypto.timingSafeEqual(candidate, original);
}

function formatProductRow(row) {
  if (!row) return null;
  const imageUrl = row.image_url || '';
  let gallery = [];
  try {
    gallery = JSON.parse(row.gallery_json || '[]');
  } catch {
    gallery = [];
  }
  if (imageUrl && !gallery.includes(imageUrl)) {
    gallery = [imageUrl, ...gallery];
  }
  return {
    id: row.id,
    name: row.name,
    brand: row.brand,
    category: row.category,
    price: row.price,
    oldPrice: row.old_price,
    rating: row.rating,
    reviews: row.reviews_count,
    badge: row.badge,
    stock: row.stock,
    colors: JSON.parse(row.colors_json || '[]'),
    specs: JSON.parse(row.specs_json || '{}'),
    description: row.description,
    imageUrl,
    gallery,
    featured: Boolean(row.featured),
  };
}

function formatUserRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    firstName: row.first_name,
    lastName: row.last_name,
    email: row.email,
    phone: row.phone,
    role: row.role,
    address: row.default_address || '',
    createdAt: row.created_at,
  };
}

function createStoreDatabase(dbPath) {
  if (dbPath !== ':memory:') {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }

  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA foreign_keys = ON;');
  if (dbPath !== ':memory:') {
    db.exec('PRAGMA journal_mode = WAL;');
  }

  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      first_name TEXT NOT NULL,
      last_name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      phone TEXT DEFAULT '',
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'customer',
      default_address TEXT DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS addresses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      label TEXT NOT NULL DEFAULT 'Home',
      full_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      region TEXT NOT NULL,
      city TEXT NOT NULL,
      digital_address TEXT DEFAULT '',
      note TEXT DEFAULT '',
      is_default INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      brand TEXT NOT NULL,
      category TEXT NOT NULL,
      price REAL NOT NULL,
      old_price REAL,
      rating REAL NOT NULL DEFAULT 5.0,
      reviews_count INTEGER NOT NULL DEFAULT 0,
      badge TEXT,
      stock INTEGER NOT NULL DEFAULT 0,
      colors_json TEXT NOT NULL DEFAULT '[]',
      specs_json TEXT NOT NULL DEFAULT '{}',
      description TEXT NOT NULL DEFAULT '',
      image_url TEXT NOT NULL DEFAULT '',
      featured INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      user_name TEXT NOT NULL,
      rating INTEGER NOT NULL,
      text TEXT NOT NULL,
      date_label TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS promo_codes (
      code TEXT PRIMARY KEY,
      discount_pct INTEGER NOT NULL,
      min_order REAL NOT NULL DEFAULT 0,
      active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      customer_name TEXT NOT NULL,
      customer_email TEXT DEFAULT '',
      customer_phone TEXT NOT NULL,
      region TEXT NOT NULL,
      city TEXT NOT NULL,
      digital_address TEXT DEFAULT '',
      delivery_note TEXT DEFAULT '',
      delivery_method TEXT NOT NULL,
      delivery_fee REAL NOT NULL,
      payment_method TEXT NOT NULL,
      payment_reference TEXT NOT NULL,
      payment_status TEXT NOT NULL,
      promo_code TEXT DEFAULT '',
      discount_amount REAL NOT NULL DEFAULT 0,
      subtotal REAL NOT NULL,
      total REAL NOT NULL,
      status TEXT NOT NULL DEFAULT 'Processing',
      date_label TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      product_id INTEGER REFERENCES products(id) ON DELETE SET NULL,
      product_name TEXT NOT NULL,
      category TEXT NOT NULL,
      color TEXT,
      unit_price REAL NOT NULL,
      qty INTEGER NOT NULL,
      image_url TEXT DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS support_tickets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      name TEXT NOT NULL,
      email TEXT DEFAULT '',
      order_id TEXT DEFAULT '',
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Open',
      admin_reply TEXT DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS banners (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tag TEXT NOT NULL,
      title TEXT NOT NULL,
      subtitle TEXT DEFAULT '',
      action_category TEXT NOT NULL DEFAULT 'all',
      image_url TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS store_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);

  // Safe migration for existing databases lacking gallery_json
  const productCols = db.prepare('PRAGMA table_info(products)').all().map(c => c.name);
  if (!productCols.includes('gallery_json')) {
    db.exec("ALTER TABLE products ADD COLUMN gallery_json TEXT NOT NULL DEFAULT '[]';");
  }

  function seedIfEmpty() {
    const insertProduct = db.prepare(`
      INSERT OR IGNORE INTO products (id, name, brand, category, price, old_price, rating, reviews_count, badge, stock, colors_json, specs_json, description, image_url, featured, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const now = new Date().toISOString();
    const { count } = db.prepare('SELECT COUNT(*) AS count FROM products').get();
    for (const p of SEED_PRODUCTS) {
      if (count === 0 || p.id >= 16) {
        insertProduct.run(
          p.id,
          p.name,
          p.brand,
          p.category,
          p.price,
          p.oldPrice,
          p.rating,
          p.reviewsCount,
          p.badge,
          p.stock,
          JSON.stringify(p.colors),
          JSON.stringify(p.specs),
          p.description,
          p.imageUrl,
          p.featured ? 1 : 0,
          now
        );
      }
    }

    if (count === 0) {
      const insertReview = db.prepare(`
        INSERT INTO reviews (product_id, user_id, user_name, rating, text, date_label, created_at)
        VALUES (?, NULL, ?, ?, ?, ?, ?)
      `);
      for (const r of SEED_REVIEWS) {
        insertReview.run(r.productId, r.userName, r.rating, r.text, r.dateLabel, now);
      }
    }

    const promoCount = db.prepare('SELECT COUNT(*) AS count FROM promo_codes').get().count;
    if (promoCount === 0) {
      const insertPromo = db.prepare('INSERT INTO promo_codes (code, discount_pct, min_order, active) VALUES (?, ?, ?, 1)');
      insertPromo.run('ELECTRO10', 10, 0);
      insertPromo.run('NEWUSER', 15, 500);
      insertPromo.run('SAVE20', 20, 5000);
    }

    const bannerCount = db.prepare('SELECT COUNT(*) AS count FROM banners').get().count;
    if (bannerCount === 0) {
      const insertBanner = db.prepare('INSERT INTO banners (tag, title, subtitle, action_category, image_url, sort_order, active) VALUES (?, ?, ?, ?, ?, ?, 1)');
      insertBanner.run('HOT DEALS', 'Latest Phones & Laptops', 'Genuine Apple, Samsung, HP & Dell deals across Ghana', 'phones', '/assets/products/iphone-15-pro-max.svg', 1);
      insertBanner.run('HOME APPLIANCES', '4K TVs, Fridges & ACs', 'LG, Samsung, Nasco & Bruhm with official warranty', 'tvs', '/assets/products/lg-65-oled-tv.svg', 2);
      insertBanner.run('PRO WORKSTATIONS', 'MacBook Pro & ThinkPad', 'Power your work with free delivery over ₵1,000', 'laptops', '/assets/products/macbook-pro-14.svg', 3);
    }

    const defaultSettings = {
      storeName: 'ElectroHub',
      announcement: 'Nationwide Delivery in Ghana · Free Shipping Over ₵1,000 · Pay via MoMo, Card or Cash',
      phone: '+233 30 200 0000',
      whatsapp: '233302000000',
      address: 'Osu Oxford St, Accra',
      freeDeliveryMin: '1000',
      deliveryFee: '50',
      expressFee: '80',
    };
    const insertSetting = db.prepare('INSERT OR IGNORE INTO store_settings (key, value) VALUES (?, ?)');
    for (const [k, v] of Object.entries(defaultSettings)) {
      insertSetting.run(k, v);
    }

    const userCount = db.prepare('SELECT COUNT(*) AS count FROM users').get().count;
    if (userCount === 0) {
      const now = new Date().toISOString();
      const insertUser = db.prepare(`
        INSERT INTO users (first_name, last_name, email, phone, password_hash, role, default_address, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `);
      const demoInfo = insertUser.run(
        'Kofi',
        'Asante',
        'demo@electrohub.com.gh',
        '+233200000000',
        hashPassword('Demo1234!'),
        'customer',
        'East Legon, Accra (GA-184-2201)',
        now
      );
      insertUser.run(
        'Ama',
        'Boateng',
        'admin@electrohub.com.gh',
        '+233240000001',
        hashPassword('Admin1234!'),
        'admin',
        'Osu Oxford Street, Accra',
        now
      );

      db.prepare(`
        INSERT INTO addresses (user_id, label, full_name, phone, region, city, digital_address, note, is_default)
        VALUES (?, 'Home', 'Kofi Asante', '+233200000000', 'Greater Accra', 'East Legon, Accra', 'GA-184-2201', 'Near A&C Mall', 1)
      `).run(demoInfo.lastInsertRowid);

      // Seed one realistic order for the demo user so tracking & history work immediately
      const orderId = 'EH100240';
      const dateLabel = new Date().toLocaleDateString('en-GH');
      db.prepare(`
        INSERT INTO orders (
          id, user_id, customer_name, customer_email, customer_phone,
          region, city, digital_address, delivery_note,
          delivery_method, delivery_fee, payment_method, payment_reference, payment_status,
          promo_code, discount_amount, subtotal, total, status, date_label, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        orderId,
        demoInfo.lastInsertRowid,
        'Kofi Asante',
        'demo@electrohub.com.gh',
        '+233200000000',
        'Greater Accra',
        'East Legon, Accra',
        'GA-184-2201',
        'Call on arrival',
        'standard',
        0,
        'momo',
        'PAY-EH-SEED-100240',
        'Paid',
        '',
        0,
        1899,
        1899,
        'Packed',
        dateLabel,
        now,
        now
      );
      db.prepare(`
        INSERT INTO order_items (order_id, product_id, product_name, category, color, unit_price, qty, image_url)
        VALUES (?, 12, 'AirPods Pro 2nd Gen', 'accessories', 'White', 1899, 1, '/assets/products/airpods-pro-2nd-gen.svg')
      `).run(orderId);
    }
  }

  seedIfEmpty();

  // ===== PRODUCTS =====
  function listProducts(filters = {}) {
    let items = db.prepare('SELECT * FROM products ORDER BY id ASC').all().map(formatProductRow);

    if (filters.category && filters.category !== 'all') {
      items = items.filter(p => p.category === filters.category);
    }
    if (filters.featured === 'true' || filters.featured === true) {
      items = items.filter(p => p.featured);
    }
    if (filters.q) {
      const q = String(filters.q).toLowerCase().trim();
      items = items.filter(
        p =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          Object.values(p.specs).some(v => String(v).toLowerCase().includes(q))
      );
    }
    if (filters.inStock === 'true' || filters.inStock === true) {
      items = items.filter(p => p.stock > 0);
    }
    if (filters.minPrice !== undefined && filters.minPrice !== '') {
      const min = Number(filters.minPrice);
      if (!Number.isNaN(min)) items = items.filter(p => p.price >= min);
    }
    if (filters.maxPrice !== undefined && filters.maxPrice !== '') {
      const max = Number(filters.maxPrice);
      if (!Number.isNaN(max)) items = items.filter(p => p.price <= max);
    }
    if (filters.brands) {
      const brands = Array.isArray(filters.brands)
        ? filters.brands
        : String(filters.brands)
            .split(',')
            .map(b => b.trim())
            .filter(Boolean);
      if (brands.length) {
        const lower = brands.map(b => b.toLowerCase());
        items = items.filter(p => lower.includes(p.brand.toLowerCase()));
      }
    }
    if (filters.categories) {
      const cats = Array.isArray(filters.categories)
        ? filters.categories
        : String(filters.categories)
            .split(',')
            .map(c => c.trim())
            .filter(Boolean);
      if (cats.length) {
        items = items.filter(p => cats.includes(p.category));
      }
    }
    if (filters.minRating !== undefined && filters.minRating !== '') {
      const r = Number(filters.minRating);
      if (!Number.isNaN(r)) items = items.filter(p => p.rating >= r);
    }

    switch (filters.sort) {
      case 'price_asc':
        items.sort((a, b) => a.price - b.price);
        break;
      case 'price_desc':
        items.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        items.sort((a, b) => b.rating - a.rating);
        break;
      case 'newest':
        items.sort((a, b) => (b.badge === 'New' ? 1 : 0) - (a.badge === 'New' ? 1 : 0) || b.id - a.id);
        break;
      default:
        items.sort((a, b) => b.reviews - a.reviews);
        break;
    }

    return items;
  }

  function getProductById(id) {
    const row = db.prepare('SELECT * FROM products WHERE id = ?').get(Number(id));
    if (!row) return null;
    const product = formatProductRow(row);
    const reviews = db
      .prepare('SELECT id, user_name AS user, rating, text, date_label AS date, created_at FROM reviews WHERE product_id = ? ORDER BY id DESC')
      .all(product.id);
    return { ...product, reviewList: reviews };
  }

  function addReview(productId, { userId = null, userName, rating, text }) {
    const product = db.prepare('SELECT id, rating, reviews_count FROM products WHERE id = ?').get(Number(productId));
    if (!product) return null;
    const numericRating = Math.min(5, Math.max(1, Math.round(Number(rating) || 5)));
    const cleanText = String(text || '').trim();
    if (cleanText.length < 3) {
      throw new Error('Review text must be at least 3 characters');
    }
    const cleanName = String(userName || 'Verified Buyer').trim() || 'Verified Buyer';
    const now = new Date().toISOString();

    db.exec('BEGIN IMMEDIATE');
    try {
      db.prepare(`
        INSERT INTO reviews (product_id, user_id, user_name, rating, text, date_label, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(product.id, userId, cleanName, numericRating, cleanText, 'Just now', now);

      const newCount = product.reviews_count + 1;
      const weighted = ((product.rating * product.reviews_count) + numericRating) / newCount;
      const roundedRating = Math.round(weighted * 10) / 10;

      db.prepare('UPDATE products SET rating = ?, reviews_count = ? WHERE id = ?').run(roundedRating, newCount, product.id);
      db.exec('COMMIT');
      return getProductById(product.id);
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
  }

  // ===== AUTH & SESSIONS =====
  function createSession(userId) {
    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 14).toISOString();
    db.prepare('INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)').run(token, userId, expiresAt);
    return token;
  }

  function getUserByToken(token) {
    if (!token) return null;
    const row = db
      .prepare(`
        SELECT u.*, s.expires_at
        FROM sessions s
        JOIN users u ON u.id = s.user_id
        WHERE s.token = ?
      `)
      .get(token);
    if (!row) return null;
    if (new Date(row.expires_at).getTime() < Date.now()) {
      db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
      return null;
    }
    return formatUserRow(row);
  }

  function revokeSession(token) {
    if (token) db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
  }

  function registerUser({ firstName, lastName, email, phone = '', password }) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!firstName || !lastName) throw new Error('First and last name are required');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) throw new Error('Invalid email address');
    if (!password || password.length < 6) throw new Error('Password must be at least 6 characters');

    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(cleanEmail);
    if (existing) throw new Error('An account with this email already exists');

    const now = new Date().toISOString();
    const res = db
      .prepare(`
        INSERT INTO users (first_name, last_name, email, phone, password_hash, role, default_address, created_at)
        VALUES (?, ?, ?, ?, ?, 'customer', '', ?)
      `)
      .run(firstName.trim(), lastName.trim(), cleanEmail, String(phone).trim(), hashPassword(password), now);

    const user = formatUserRow(db.prepare('SELECT * FROM users WHERE id = ?').get(res.lastInsertRowid));
    const token = createSession(user.id);
    return { user, token };
  }

  function loginUser({ email, password }) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    const row = db.prepare('SELECT * FROM users WHERE email = ?').get(cleanEmail);
    if (!row || !verifyPassword(password, row.password_hash)) {
      throw new Error('Invalid email or password');
    }
    const user = formatUserRow(row);
    const token = createSession(user.id);
    return { user, token };
  }

  function updateUserProfile(userId, { firstName, lastName, phone, address }) {
    const row = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
    if (!row) throw new Error('User not found');
    db.prepare(`
      UPDATE users SET first_name = ?, last_name = ?, phone = ?, default_address = ? WHERE id = ?
    `).run(
      (firstName || row.first_name).trim(),
      (lastName || row.last_name).trim(),
      phone !== undefined ? String(phone).trim() : row.phone,
      address !== undefined ? String(address).trim() : row.default_address,
      userId
    );
    return formatUserRow(db.prepare('SELECT * FROM users WHERE id = ?').get(userId));
  }

  // ===== ADDRESSES =====
  function listAddresses(userId) {
    return db
      .prepare('SELECT id, label, full_name AS fullName, phone, region, city, digital_address AS digitalAddress, note, is_default AS isDefault FROM addresses WHERE user_id = ? ORDER BY is_default DESC, id DESC')
      .all(userId);
  }

  function saveAddress(userId, addr) {
    if (!addr.fullName || !addr.phone || !addr.region || !addr.city) {
      throw new Error('Full name, phone, region, and city are required');
    }
    db.exec('BEGIN IMMEDIATE');
    try {
      if (addr.isDefault) {
        db.prepare('UPDATE addresses SET is_default = 0 WHERE user_id = ?').run(userId);
      }
      const res = db
        .prepare(`
          INSERT INTO addresses (user_id, label, full_name, phone, region, city, digital_address, note, is_default)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `)
        .run(
          userId,
          (addr.label || 'Home').trim(),
          addr.fullName.trim(),
          addr.phone.trim(),
          addr.region.trim(),
          addr.city.trim(),
          (addr.digitalAddress || '').trim(),
          (addr.note || '').trim(),
          addr.isDefault ? 1 : 0
        );
      if (addr.isDefault) {
        const formatted = `${addr.city.trim()}, ${addr.region.trim()}${addr.digitalAddress ? ` (${addr.digitalAddress.trim()})` : ''}`;
        db.prepare('UPDATE users SET default_address = ? WHERE id = ?').run(formatted, userId);
      }
      db.exec('COMMIT');
      return listAddresses(userId).find(a => a.id === Number(res.lastInsertRowid));
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
  }

  function deleteAddress(userId, addressId) {
    db.prepare('DELETE FROM addresses WHERE id = ? AND user_id = ?').run(Number(addressId), userId);
  }

  // ===== PROMO CODES =====
  function validatePromo(code, subtotal) {
    const clean = String(code || '').trim().toUpperCase();
    if (!clean) return { valid: false, error: 'Enter a promo code' };
    const promo = db.prepare('SELECT * FROM promo_codes WHERE code = ? AND active = 1').get(clean);
    if (!promo) return { valid: false, error: 'Invalid promo code' };
    if (subtotal < promo.min_order) {
      return {
        valid: false,
        error: `Minimum order of ₵${promo.min_order.toLocaleString('en-GH')} required for ${promo.code}`,
      };
    }
    const discountAmount = Math.round((subtotal * promo.discount_pct) / 100);
    return {
      valid: true,
      code: promo.code,
      discountPct: promo.discount_pct,
      discountAmount,
    };
  }

  // ===== ORDERS =====
  function formatOrder(orderRow) {
    if (!orderRow) return null;
    const items = db
      .prepare('SELECT product_id AS id, product_name AS name, category, color, unit_price AS price, qty, image_url AS imageUrl FROM order_items WHERE order_id = ?')
      .all(orderRow.id);
    return {
      id: orderRow.id,
      userId: orderRow.user_id,
      customerName: orderRow.customer_name,
      customerEmail: orderRow.customer_email,
      customerPhone: orderRow.customer_phone,
      region: orderRow.region,
      city: orderRow.city,
      digitalAddress: orderRow.digital_address,
      deliveryNote: orderRow.delivery_note,
      address: `${orderRow.city}, ${orderRow.region}${orderRow.digital_address ? ` (${orderRow.digital_address})` : ''}`,
      deliveryMethod: orderRow.delivery_method,
      deliveryFee: orderRow.delivery_fee,
      paymentMethod: orderRow.payment_method,
      paymentReference: orderRow.payment_reference,
      paymentStatus: orderRow.payment_status,
      promoCode: orderRow.promo_code,
      discountAmount: orderRow.discount_amount,
      subtotal: orderRow.subtotal,
      total: orderRow.total,
      status: orderRow.status,
      date: orderRow.date_label,
      createdAt: orderRow.created_at,
      updatedAt: orderRow.updated_at,
      items,
    };
  }

  function placeOrder(userId, payload) {
    const items = Array.isArray(payload.items) ? payload.items : [];
    if (items.length === 0) throw new Error('Your cart is empty');

    const customerName = String(payload.customerName || '').trim();
    const customerPhone = String(payload.customerPhone || '').trim();
    const customerEmail = String(payload.customerEmail || '').trim();
    const region = String(payload.region || 'Greater Accra').trim();
    const city = String(payload.city || '').trim();
    const digitalAddress = String(payload.digitalAddress || '').trim();
    const deliveryNote = String(payload.deliveryNote || '').trim();
    const deliveryMethod = ['standard', 'express', 'pickup'].includes(payload.deliveryMethod)
      ? payload.deliveryMethod
      : 'standard';
    const paymentMethod = ['momo', 'card', 'cod', 'bank'].includes(payload.paymentMethod)
      ? payload.paymentMethod
      : 'momo';

    if (!customerName || !customerPhone) {
      throw new Error('Customer name and phone number are required');
    }
    if (deliveryMethod !== 'pickup' && !city) {
      throw new Error('City / Town is required for delivery');
    }

    db.exec('BEGIN IMMEDIATE');
    try {
      let subtotal = 0;
      const verifiedItems = [];

      for (const reqItem of items) {
        const productId = Number(reqItem.id);
        const qty = Math.floor(Number(reqItem.qty) || 0);
        if (qty <= 0) throw new Error('Invalid item quantity');

        const product = db.prepare('SELECT * FROM products WHERE id = ?').get(productId);
        if (!product) throw new Error(`Product #${productId} was not found`);
        if (product.stock < qty) {
          throw new Error(`Only ${product.stock} left in stock for ${product.name}`);
        }

        const updateStock = db
          .prepare('UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?')
          .run(qty, productId, qty);
        if (updateStock.changes === 0) {
          throw new Error(`Insufficient stock for ${product.name}`);
        }

        subtotal += product.price * qty;
        verifiedItems.push({
          productId: product.id,
          name: product.name,
          category: product.category,
          color: reqItem.color || null,
          unitPrice: product.price,
          qty,
          imageUrl: product.image_url,
        });
      }

      let promoCode = '';
      let discountAmount = 0;
      if (payload.promoCode) {
        const promo = validatePromo(payload.promoCode, subtotal);
        if (!promo.valid) throw new Error(promo.error);
        promoCode = promo.code;
        discountAmount = promo.discountAmount;
      }

      const discountedSubtotal = Math.max(0, subtotal - discountAmount);
      let deliveryFee = 0;
      if (deliveryMethod === 'express') deliveryFee = 80;
      else if (deliveryMethod === 'standard') deliveryFee = discountedSubtotal >= 1000 ? 0 : 50;

      const total = discountedSubtotal + deliveryFee;
      const orderId = `EH${Date.now().toString().slice(-6)}${Math.floor(10 + Math.random() * 89)}`;
      const paymentReference = `PAY-${orderId}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
      const paymentStatus = paymentMethod === 'cod' ? 'Pay on Delivery' : paymentMethod === 'bank' ? 'Awaiting Transfer' : 'Paid';
      const now = new Date().toISOString();
      const dateLabel = new Date().toLocaleDateString('en-GH');

      db.prepare(`
        INSERT INTO orders (
          id, user_id, customer_name, customer_email, customer_phone,
          region, city, digital_address, delivery_note,
          delivery_method, delivery_fee, payment_method, payment_reference, payment_status,
          promo_code, discount_amount, subtotal, total, status, date_label, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Processing', ?, ?, ?)
      `).run(
        orderId,
        userId || null,
        customerName,
        customerEmail,
        customerPhone,
        region,
        city || 'Store Pickup — Osu, Accra',
        digitalAddress,
        deliveryNote,
        deliveryMethod,
        deliveryFee,
        paymentMethod,
        paymentReference,
        paymentStatus,
        promoCode,
        discountAmount,
        subtotal,
        total,
        dateLabel,
        now,
        now
      );

      const insertOrderItem = db.prepare(`
        INSERT INTO order_items (order_id, product_id, product_name, category, color, unit_price, qty, image_url)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `);
      for (const item of verifiedItems) {
        insertOrderItem.run(
          orderId,
          item.productId,
          item.name,
          item.category,
          item.color,
          item.unitPrice,
          item.qty,
          item.imageUrl
        );
      }

      db.exec('COMMIT');
      return getOrderById(orderId);
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
  }

  function listUserOrders(userId) {
    const rows = db.prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC').all(userId);
    return rows.map(formatOrder);
  }

  function getOrderById(orderId) {
    const clean = String(orderId || '').trim().replace(/^#/, '');
    const row = db.prepare('SELECT * FROM orders WHERE id = ?').get(clean);
    return formatOrder(row);
  }

  function cancelOrder(orderId, user) {
    const clean = String(orderId || '').trim().replace(/^#/, '');
    const row = db.prepare('SELECT * FROM orders WHERE id = ?').get(clean);
    if (!row) throw new Error('Order not found');
    if (user && user.role !== 'admin' && row.user_id && row.user_id !== user.id) {
      throw new Error('Not authorized to cancel this order');
    }
    if (row.status !== 'Processing') {
      throw new Error(`Order cannot be cancelled once it is ${row.status}`);
    }

    db.exec('BEGIN IMMEDIATE');
    try {
      const items = db.prepare('SELECT product_id, qty FROM order_items WHERE order_id = ?').all(clean);
      for (const item of items) {
        if (item.product_id) {
          db.prepare('UPDATE products SET stock = stock + ? WHERE id = ?').run(item.qty, item.product_id);
        }
      }
      db.prepare('UPDATE orders SET status = ?, updated_at = ? WHERE id = ?').run(
        'Cancelled',
        new Date().toISOString(),
        clean
      );
      db.exec('COMMIT');
      return getOrderById(clean);
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
  }

  // ===== ADMIN =====
  function getAdminSummary() {
    const orders = db.prepare('SELECT * FROM orders ORDER BY created_at DESC').all();
    const products = db.prepare('SELECT * FROM products ORDER BY stock ASC').all().map(formatProductRow);
    const totalRevenue = orders
      .filter(o => o.status !== 'Cancelled')
      .reduce((sum, o) => sum + o.total, 0);
    const lowStock = products.filter(p => p.stock <= 5);
    const openTicketsCount = db.prepare("SELECT COUNT(*) AS count FROM support_tickets WHERE status = 'Open'").get().count;
    return {
      totalRevenue,
      totalOrders: orders.length,
      activeOrders: orders.filter(o => !['Delivered', 'Cancelled'].includes(o.status)).length,
      totalProducts: products.length,
      lowStockCount: lowStock.length,
      openTicketsCount,
      lowStockProducts: lowStock,
      recentOrders: orders.slice(0, 20).map(formatOrder),
      promos: listPromos(),
      tickets: listAllSupportTickets(),
      banners: listBanners(false),
      settings: getSettings(),
    };
  }

  // ===== BANNERS & STORE SETTINGS =====
  function listBanners(activeOnly = true) {
    const sql = activeOnly
      ? 'SELECT id, tag, title, subtitle, action_category AS action, image_url AS image, sort_order AS sortOrder, active FROM banners WHERE active = 1 ORDER BY sort_order ASC, id ASC'
      : 'SELECT id, tag, title, subtitle, action_category AS action, image_url AS image, sort_order AS sortOrder, active FROM banners ORDER BY sort_order ASC, id ASC';
    return db.prepare(sql).all().map(b => ({ ...b, active: Boolean(b.active) }));
  }

  function saveBanner(id, data) {
    if (!data.title || !data.image) throw new Error('Banner title and image are required');
    if (id) {
      const existing = db.prepare('SELECT * FROM banners WHERE id = ?').get(Number(id));
      if (!existing) throw new Error('Banner not found');
      db.prepare(`
        UPDATE banners SET tag = ?, title = ?, subtitle = ?, action_category = ?, image_url = ?, sort_order = ?, active = ? WHERE id = ?
      `).run(
        String(data.tag || existing.tag).trim(),
        String(data.title).trim(),
        String(data.subtitle || '').trim(),
        String(data.action || 'all').trim(),
        String(data.image).trim(),
        Number(data.sortOrder ?? existing.sort_order),
        data.active === false ? 0 : 1,
        Number(id)
      );
      return listBanners(false).find(b => b.id === Number(id));
    }
    const res = db.prepare(`
      INSERT INTO banners (tag, title, subtitle, action_category, image_url, sort_order, active)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      String(data.tag || 'FEATURED').trim(),
      String(data.title).trim(),
      String(data.subtitle || '').trim(),
      String(data.action || 'all').trim(),
      String(data.image).trim(),
      Number(data.sortOrder || 0),
      data.active === false ? 0 : 1
    );
    return listBanners(false).find(b => b.id === Number(res.lastInsertRowid));
  }

  function deleteBanner(id) {
    const res = db.prepare('DELETE FROM banners WHERE id = ?').run(Number(id));
    if (res.changes === 0) throw new Error('Banner not found');
  }

  function getSettings() {
    const rows = db.prepare('SELECT key, value FROM store_settings').all();
    const map = {};
    for (const r of rows) map[r.key] = r.value;
    return map;
  }

  function updateSettings(updates = {}) {
    const stmt = db.prepare('INSERT INTO store_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value');
    const allowed = ['storeName', 'announcement', 'phone', 'whatsapp', 'address', 'freeDeliveryMin', 'deliveryFee', 'expressFee'];
    for (const key of allowed) {
      if (updates[key] !== undefined) {
        stmt.run(key, String(updates[key]).trim());
      }
    }
    return getSettings();
  }

  // ===== PROMOS ADMIN =====
  function listPromos() {
    return db.prepare('SELECT code, discount_pct AS discountPct, min_order AS minOrder, active FROM promo_codes ORDER BY code ASC').all()
      .map(p => ({ ...p, active: Boolean(p.active) }));
  }

  function createPromo({ code, discountPct, minOrder = 0 }) {
    const clean = String(code || '').trim().toUpperCase();
    const pct = Math.floor(Number(discountPct) || 0);
    const min = Math.max(0, Number(minOrder) || 0);
    if (!clean || clean.length < 3) throw new Error('Promo code must be at least 3 characters');
    if (pct < 1 || pct > 90) throw new Error('Discount percentage must be between 1 and 90');
    const existing = db.prepare('SELECT code FROM promo_codes WHERE code = ?').get(clean);
    if (existing) throw new Error('Promo code already exists');
    db.prepare('INSERT INTO promo_codes (code, discount_pct, min_order, active) VALUES (?, ?, ?, 1)').run(clean, pct, min);
    return listPromos().find(p => p.code === clean);
  }

  function togglePromo(code) {
    const clean = String(code || '').trim().toUpperCase();
    const existing = db.prepare('SELECT code, active FROM promo_codes WHERE code = ?').get(clean);
    if (!existing) throw new Error('Promo code not found');
    db.prepare('UPDATE promo_codes SET active = ? WHERE code = ?').run(existing.active ? 0 : 1, clean);
    return listPromos().find(p => p.code === clean);
  }

  // ===== SUPPORT TICKETS =====
  function createSupportTicket(userId, payload) {
    const name = String(payload.name || '').trim();
    const email = String(payload.email || '').trim();
    const orderId = String(payload.orderId || '').trim().replace(/^#/, '');
    const subject = String(payload.subject || '').trim();
    const message = String(payload.message || '').trim();
    if (!name || !subject || message.length < 5) {
      throw new Error('Name, subject, and message (min 5 chars) are required');
    }
    const now = new Date().toISOString();
    const res = db.prepare(`
      INSERT INTO support_tickets (user_id, name, email, order_id, subject, message, status, admin_reply, created_at)
      VALUES (?, ?, ?, ?, ?, ?, 'Open', '', ?)
    `).run(userId || null, name, email, orderId, subject, message, now);
    return db.prepare('SELECT id, user_id AS userId, name, email, order_id AS orderId, subject, message, status, admin_reply AS adminReply, created_at AS createdAt FROM support_tickets WHERE id = ?').get(res.lastInsertRowid);
  }

  function listUserSupportTickets(userId) {
    return db.prepare('SELECT id, user_id AS userId, name, email, order_id AS orderId, subject, message, status, admin_reply AS adminReply, created_at AS createdAt FROM support_tickets WHERE user_id = ? ORDER BY id DESC').all(userId);
  }

  function listAllSupportTickets() {
    return db.prepare('SELECT id, user_id AS userId, name, email, order_id AS orderId, subject, message, status, admin_reply AS adminReply, created_at AS createdAt FROM support_tickets ORDER BY id DESC').all();
  }

  function replySupportTicket(id, { reply, status = 'Resolved' }) {
    const existing = db.prepare('SELECT id FROM support_tickets WHERE id = ?').get(Number(id));
    if (!existing) throw new Error('Support ticket not found');
    const cleanStatus = ['Open', 'Resolved'].includes(status) ? status : 'Resolved';
    db.prepare('UPDATE support_tickets SET admin_reply = ?, status = ? WHERE id = ?').run(
      String(reply || '').trim(),
      cleanStatus,
      Number(id)
    );
    return db.prepare('SELECT id, user_id AS userId, name, email, order_id AS orderId, subject, message, status, admin_reply AS adminReply, created_at AS createdAt FROM support_tickets WHERE id = ?').get(Number(id));
  }

  function updateOrderStatus(orderId, status) {
    const allowed = ['Processing', 'Confirmed', 'Packed', 'Shipped', 'Delivered', 'Cancelled'];
    if (!allowed.includes(status)) throw new Error('Invalid order status');
    const clean = String(orderId || '').trim().replace(/^#/, '');
    const row = db.prepare('SELECT * FROM orders WHERE id = ?').get(clean);
    if (!row) throw new Error('Order not found');
    const paymentStatus = status === 'Delivered' && row.payment_status === 'Pay on Delivery' ? 'Paid' : row.payment_status;
    db.prepare('UPDATE orders SET status = ?, payment_status = ?, updated_at = ? WHERE id = ?').run(
      status,
      paymentStatus,
      new Date().toISOString(),
      clean
    );
    return getOrderById(clean);
  }

  function createProduct(data) {
    if (!data.name || !data.brand || !data.category || data.price === undefined) {
      throw new Error('Name, brand, category, and price are required');
    }
    const now = new Date().toISOString();
    const categoryDefaults = {
      laptops: '/assets/products/macbook-pro-14.svg',
      phones: '/assets/products/iphone-15-pro-max.svg',
      tablets: '/assets/products/ipad-pro-12-9.svg',
      tvs: '/assets/products/samsung-55-4k-tv.svg',
      fridges: '/assets/products/lg-side-by-side-fridge.svg',
      ac: '/assets/products/bruhm-1-5hp-ac.svg',
      accessories: '/assets/products/anker-65w-gan-charger.svg',
    };
    const galleryList = Array.isArray(data.gallery) ? data.gallery.map(u => String(u).trim()).filter(Boolean) : [];
    const primaryImage = String(data.imageUrl || galleryList[0] || categoryDefaults[data.category] || categoryDefaults.accessories).trim();
    const mergedGallery = galleryList.length ? galleryList : [primaryImage];
    const colorsList = Array.isArray(data.colors)
      ? data.colors.map(c => String(c).trim()).filter(Boolean)
      : String(data.colors || '').split(',').map(c => c.trim()).filter(Boolean);
    const specsObj = data.specs && typeof data.specs === 'object' ? data.specs : {};

    const res = db
      .prepare(`
        INSERT INTO products (name, brand, category, price, old_price, rating, reviews_count, badge, stock, colors_json, specs_json, description, image_url, gallery_json, featured, created_at)
        VALUES (?, ?, ?, ?, ?, 5.0, 0, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .run(
        String(data.name).trim(),
        String(data.brand).trim(),
        String(data.category).trim(),
        Number(data.price),
        data.oldPrice ? Number(data.oldPrice) : null,
        data.badge || null,
        Math.max(0, Math.floor(Number(data.stock) || 0)),
        JSON.stringify(colorsList.length ? colorsList : ['Black']),
        JSON.stringify(specsObj),
        String(data.description || '').trim(),
        primaryImage,
        JSON.stringify(mergedGallery),
        data.featured ? 1 : 0,
        now
      );
    return getProductById(res.lastInsertRowid);
  }

  function updateProduct(id, data) {
    const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(Number(id));
    if (!existing) throw new Error('Product not found');

    const colorsJson = data.colors !== undefined
      ? JSON.stringify(
          (Array.isArray(data.colors)
            ? data.colors
            : String(data.colors).split(',')
          ).map(c => String(c).trim()).filter(Boolean)
        )
      : existing.colors_json;

    const specsJson = data.specs !== undefined && typeof data.specs === 'object'
      ? JSON.stringify(data.specs)
      : existing.specs_json;

    let nextImageUrl = data.imageUrl !== undefined && String(data.imageUrl).trim()
      ? String(data.imageUrl).trim()
      : existing.image_url;
    let nextGalleryJson = existing.gallery_json || '[]';
    if (Array.isArray(data.gallery)) {
      const cleaned = data.gallery.map(u => String(u).trim()).filter(Boolean);
      nextGalleryJson = JSON.stringify(cleaned);
      if (!data.imageUrl && cleaned[0]) nextImageUrl = cleaned[0];
    }

    db.prepare(`
      UPDATE products SET
        name = ?,
        brand = ?,
        category = ?,
        price = ?,
        old_price = ?,
        badge = ?,
        stock = ?,
        colors_json = ?,
        specs_json = ?,
        description = ?,
        image_url = ?,
        gallery_json = ?,
        featured = ?
      WHERE id = ?
    `).run(
      data.name !== undefined ? String(data.name).trim() : existing.name,
      data.brand !== undefined ? String(data.brand).trim() : existing.brand,
      data.category !== undefined ? String(data.category).trim() : existing.category,
      data.price !== undefined ? Number(data.price) : existing.price,
      data.oldPrice !== undefined ? (data.oldPrice ? Number(data.oldPrice) : null) : existing.old_price,
      data.badge !== undefined ? (data.badge || null) : existing.badge,
      data.stock !== undefined ? Math.max(0, Math.floor(Number(data.stock))) : existing.stock,
      colorsJson,
      specsJson,
      data.description !== undefined ? String(data.description).trim() : existing.description,
      nextImageUrl,
      nextGalleryJson,
      data.featured !== undefined ? (data.featured ? 1 : 0) : existing.featured,
      Number(id)
    );
    return getProductById(id);
  }

  function deleteProduct(id) {
    const res = db.prepare('DELETE FROM products WHERE id = ?').run(Number(id));
    if (res.changes === 0) throw new Error('Product not found');
  }

  return {
    db,
    close: () => db.close(),
    listProducts,
    getProductById,
    addReview,
    registerUser,
    loginUser,
    getUserByToken,
    revokeSession,
    updateUserProfile,
    listAddresses,
    saveAddress,
    deleteAddress,
    validatePromo,
    placeOrder,
    listUserOrders,
    getOrderById,
    cancelOrder,
    getAdminSummary,
    updateOrderStatus,
    createProduct,
    updateProduct,
    deleteProduct,
    listPromos,
    createPromo,
    togglePromo,
    createSupportTicket,
    listUserSupportTickets,
    listAllSupportTickets,
    replySupportTicket,
    listBanners,
    saveBanner,
    deleteBanner,
    getSettings,
    updateSettings,
  };
}

module.exports = { createStoreDatabase };
