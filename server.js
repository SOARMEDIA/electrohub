const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { URL } = require('node:url');
const { createStoreDatabase } = require('./src/db');

const ROOT_DIR = __dirname;
const DEFAULT_DB_PATH = process.env.ELECTROHUB_DB || path.join(ROOT_DIR, 'data', 'electrohub.db');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
};

function parseCookies(req) {
  const header = req.headers.cookie || '';
  const result = {};
  for (const pair of header.split(';')) {
    const idx = pair.indexOf('=');
    if (idx === -1) continue;
    const key = pair.slice(0, idx).trim();
    const val = decodeURIComponent(pair.slice(idx + 1).trim());
    if (key) result[key] = val;
  }
  return result;
}

function getSessionToken(req) {
  const auth = req.headers.authorization || '';
  if (auth.startsWith('Bearer ')) return auth.slice(7).trim();
  return parseCookies(req).eh_session || null;
}

function setSessionCookie(res, token) {
  res.setHeader(
    'Set-Cookie',
    `eh_session=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${60 * 60 * 24 * 14}`
  );
}

function clearSessionCookie(res) {
  res.setHeader('Set-Cookie', 'eh_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0');
}

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

function readJsonBody(req, maxBytes = 1024 * 1024) {
  return new Promise((resolve, reject) => {
    let raw = '';
    let size = 0;
    req.on('data', chunk => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error('Request body too large'));
        req.destroy();
        return;
      }
      raw += chunk.toString('utf8');
    });
    req.on('end', () => {
      if (!raw.trim()) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('Invalid JSON payload'));
      }
    });
    req.on('error', reject);
  });
}

function serveStatic(req, res, pathname) {
  let cleanPath = pathname === '/' ? '/index.html' : pathname === '/admin' || pathname === '/admin/' ? '/admin.html' : pathname;
  try {
    cleanPath = decodeURIComponent(cleanPath);
  } catch {
    res.writeHead(400);
    res.end('Bad Request');
    return;
  }

  // Prevent access to backend/internal directories
  if (cleanPath.startsWith('/src/') || cleanPath.startsWith('/data/') || cleanPath.startsWith('/tests/') || cleanPath === '/server.js' || cleanPath === '/package.json') {
    const notFound = path.join(ROOT_DIR, '404.html');
    res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
    fs.createReadStream(notFound).pipe(res);
    return;
  }

  const resolved = path.resolve(ROOT_DIR, '.' + cleanPath);
  if (!resolved.startsWith(ROOT_DIR)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.stat(resolved, (err, stats) => {
    if (err || !stats.isFile()) {
      const notFound = path.join(ROOT_DIR, '404.html');
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
      fs.createReadStream(notFound).pipe(res);
      return;
    }

    const ext = path.extname(resolved).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': contentType });
    fs.createReadStream(resolved).pipe(res);
  });
}

function createAppServer(options = {}) {
  const storeDb = createStoreDatabase(options.dbPath || DEFAULT_DB_PATH);

  const server = http.createServer(async (req, res) => {
    const reqUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    const pathname = reqUrl.pathname;
    const method = req.method.toUpperCase();

    if (!pathname.startsWith('/api/')) {
      if (method !== 'GET' && method !== 'HEAD') {
        sendJson(res, 405, { error: 'Method not allowed' });
        return;
      }
      serveStatic(req, res, pathname);
      return;
    }

    const token = getSessionToken(req);
    const currentUser = storeDb.getUserByToken(token);

    try {
      // ===== HEALTH & STOREFRONT CONFIG =====
      if (method === 'GET' && pathname === '/api/health') {
        sendJson(res, 200, { ok: true, service: 'electrohub', time: new Date().toISOString() });
        return;
      }

      if (method === 'GET' && pathname === '/api/storefront') {
        sendJson(res, 200, {
          banners: storeDb.listBanners(true),
          settings: storeDb.getSettings(),
        });
        return;
      }

      // ===== PRODUCTS =====
      if (method === 'GET' && pathname === '/api/products') {
        const filters = Object.fromEntries(reqUrl.searchParams.entries());
        const products = storeDb.listProducts(filters);
        sendJson(res, 200, { products });
        return;
      }

      const productMatch = pathname.match(/^\/api\/products\/(\d+)$/);
      if (method === 'GET' && productMatch) {
        const product = storeDb.getProductById(productMatch[1]);
        if (!product) {
          sendJson(res, 404, { error: 'Product not found' });
          return;
        }
        sendJson(res, 200, { product });
        return;
      }

      const reviewMatch = pathname.match(/^\/api\/products\/(\d+)\/reviews$/);
      if (method === 'POST' && reviewMatch) {
        const body = await readJsonBody(req);
        const userName = currentUser
          ? `${currentUser.firstName} ${currentUser.lastName[0]}.`
          : body.userName;
        const updated = storeDb.addReview(reviewMatch[1], {
          userId: currentUser ? currentUser.id : null,
          userName,
          rating: body.rating,
          text: body.text,
        });
        if (!updated) {
          sendJson(res, 404, { error: 'Product not found' });
          return;
        }
        sendJson(res, 201, { product: updated });
        return;
      }

      // ===== AUTH =====
      if (method === 'POST' && pathname === '/api/auth/register') {
        const body = await readJsonBody(req);
        const { user, token: newToken } = storeDb.registerUser(body);
        setSessionCookie(res, newToken);
        sendJson(res, 201, { user });
        return;
      }

      if (method === 'POST' && pathname === '/api/auth/login') {
        const body = await readJsonBody(req);
        const { user, token: newToken } = storeDb.loginUser(body);
        setSessionCookie(res, newToken);
        sendJson(res, 200, { user });
        return;
      }

      if (method === 'POST' && pathname === '/api/auth/logout') {
        storeDb.revokeSession(token);
        clearSessionCookie(res);
        sendJson(res, 200, { ok: true });
        return;
      }

      if (method === 'GET' && pathname === '/api/auth/me') {
        sendJson(res, 200, { user: currentUser || null });
        return;
      }

      if (method === 'PUT' && pathname === '/api/auth/me') {
        if (!currentUser) {
          sendJson(res, 401, { error: 'Authentication required' });
          return;
        }
        const body = await readJsonBody(req);
        const user = storeDb.updateUserProfile(currentUser.id, body);
        sendJson(res, 200, { user });
        return;
      }

      // ===== ADDRESSES =====
      if (method === 'GET' && pathname === '/api/addresses') {
        if (!currentUser) {
          sendJson(res, 401, { error: 'Authentication required' });
          return;
        }
        sendJson(res, 200, { addresses: storeDb.listAddresses(currentUser.id) });
        return;
      }

      if (method === 'POST' && pathname === '/api/addresses') {
        if (!currentUser) {
          sendJson(res, 401, { error: 'Authentication required' });
          return;
        }
        const body = await readJsonBody(req);
        const address = storeDb.saveAddress(currentUser.id, body);
        sendJson(res, 201, { address, addresses: storeDb.listAddresses(currentUser.id) });
        return;
      }

      const addrDeleteMatch = pathname.match(/^\/api\/addresses\/(\d+)$/);
      if (method === 'DELETE' && addrDeleteMatch) {
        if (!currentUser) {
          sendJson(res, 401, { error: 'Authentication required' });
          return;
        }
        storeDb.deleteAddress(currentUser.id, addrDeleteMatch[1]);
        sendJson(res, 200, { addresses: storeDb.listAddresses(currentUser.id) });
        return;
      }

      // ===== PROMOS =====
      if (method === 'POST' && pathname === '/api/promos/validate') {
        const body = await readJsonBody(req);
        const result = storeDb.validatePromo(body.code, Number(body.subtotal) || 0);
        sendJson(res, result.valid ? 200 : 400, result);
        return;
      }

      // ===== PAYMENTS CONFIG =====
      if (method === 'GET' && pathname === '/api/payments/config') {
        const paystackKey = process.env.PAYSTACK_PUBLIC_KEY || '';
        sendJson(res, 200, {
          provider: paystackKey ? 'paystack' : 'sandbox',
          publicKey: paystackKey,
          currency: 'GHS',
        });
        return;
      }

      // ===== SUPPORT TICKETS =====
      if (method === 'GET' && pathname === '/api/support') {
        if (!currentUser) {
          sendJson(res, 200, { tickets: [] });
          return;
        }
        sendJson(res, 200, { tickets: storeDb.listUserSupportTickets(currentUser.id) });
        return;
      }

      if (method === 'POST' && pathname === '/api/support') {
        const body = await readJsonBody(req);
        const ticket = storeDb.createSupportTicket(currentUser ? currentUser.id : null, {
          name: body.name || (currentUser ? `${currentUser.firstName} ${currentUser.lastName}` : ''),
          email: body.email || currentUser?.email || '',
          orderId: body.orderId || '',
          subject: body.subject,
          message: body.message,
        });
        sendJson(res, 201, { ticket });
        return;
      }

      // ===== ORDERS =====
      if (method === 'POST' && pathname === '/api/orders') {
        const body = await readJsonBody(req);
        const order = storeDb.placeOrder(currentUser ? currentUser.id : null, body);
        sendJson(res, 201, { order });
        return;
      }

      if (method === 'GET' && pathname === '/api/orders') {
        if (!currentUser) {
          sendJson(res, 200, { orders: [] });
          return;
        }
        sendJson(res, 200, { orders: storeDb.listUserOrders(currentUser.id) });
        return;
      }

      const orderCancelMatch = pathname.match(/^\/api\/orders\/([^/]+)\/cancel$/);
      if (method === 'POST' && orderCancelMatch) {
        const order = storeDb.cancelOrder(orderCancelMatch[1], currentUser);
        sendJson(res, 200, { order });
        return;
      }

      const orderGetMatch = pathname.match(/^\/api\/orders\/([^/]+)$/);
      if (method === 'GET' && orderGetMatch) {
        const order = storeDb.getOrderById(orderGetMatch[1]);
        if (!order) {
          sendJson(res, 404, { error: 'Order not found' });
          return;
        }
        sendJson(res, 200, { order });
        return;
      }

      // ===== ADMIN =====
      if (pathname.startsWith('/api/admin/')) {
        if (!currentUser || currentUser.role !== 'admin') {
          sendJson(res, 403, { error: 'Admin access required' });
          return;
        }

        if (method === 'GET' && pathname === '/api/admin/summary') {
          sendJson(res, 200, storeDb.getAdminSummary());
          return;
        }

        if (method === 'POST' && pathname === '/api/admin/products') {
          const body = await readJsonBody(req);
          const product = storeDb.createProduct(body);
          sendJson(res, 201, { product });
          return;
        }

        const adminProdMatch = pathname.match(/^\/api\/admin\/products\/(\d+)$/);
        if (method === 'PUT' && adminProdMatch) {
          const body = await readJsonBody(req);
          const product = storeDb.updateProduct(adminProdMatch[1], body);
          sendJson(res, 200, { product });
          return;
        }
        if (method === 'DELETE' && adminProdMatch) {
          storeDb.deleteProduct(adminProdMatch[1]);
          sendJson(res, 200, { ok: true });
          return;
        }

        const adminOrderStatusMatch = pathname.match(/^\/api\/admin\/orders\/([^/]+)\/status$/);
        if (method === 'PATCH' && adminOrderStatusMatch) {
          const body = await readJsonBody(req);
          const order = storeDb.updateOrderStatus(adminOrderStatusMatch[1], body.status);
          sendJson(res, 200, { order });
          return;
        }

        if (method === 'GET' && pathname === '/api/admin/promos') {
          sendJson(res, 200, { promos: storeDb.listPromos() });
          return;
        }

        if (method === 'POST' && pathname === '/api/admin/promos') {
          const body = await readJsonBody(req);
          const promo = storeDb.createPromo(body);
          sendJson(res, 201, { promo });
          return;
        }

        const adminPromoToggleMatch = pathname.match(/^\/api\/admin\/promos\/([^/]+)\/toggle$/);
        if (method === 'PATCH' && adminPromoToggleMatch) {
          const promo = storeDb.togglePromo(adminPromoToggleMatch[1]);
          sendJson(res, 200, { promo });
          return;
        }

        const adminTicketMatch = pathname.match(/^\/api\/admin\/support\/(\d+)$/);
        if (method === 'PATCH' && adminTicketMatch) {
          const body = await readJsonBody(req);
          const ticket = storeDb.replySupportTicket(adminTicketMatch[1], body);
          sendJson(res, 200, { ticket });
          return;
        }

        if (method === 'POST' && pathname === '/api/admin/upload') {
          const body = await readJsonBody(req, 12 * 1024 * 1024);
          const match = String(body.dataUrl || '').match(/^data:image\/(png|jpeg|jpg|webp|svg\+xml);base64,([A-Za-z0-9+/=]+)$/i);
          if (!match) {
            sendJson(res, 400, { error: 'Please upload a valid PNG, JPG, WEBP, or SVG image' });
            return;
          }
          const extMap = { png: '.png', jpeg: '.jpg', jpg: '.jpg', webp: '.webp', 'svg+xml': '.svg' };
          const ext = extMap[match[1].toLowerCase()] || '.png';
          const baseName = String(body.filename || 'product')
            .replace(/\.[^.]+$/, '')
            .replace(/[^a-zA-Z0-9_-]/g, '-')
            .slice(0, 40) || 'product';
          const outName = `${baseName}-${Date.now()}${ext}`;
          const uploadDir = path.join(ROOT_DIR, 'assets', 'products', 'uploads');
          fs.mkdirSync(uploadDir, { recursive: true });
          const buf = Buffer.from(match[2], 'base64');
          fs.writeFileSync(path.join(uploadDir, outName), buf);
          sendJson(res, 201, { url: `/assets/products/uploads/${outName}`, name: outName, size: buf.length });
          return;
        }

        if (method === 'GET' && pathname === '/api/admin/media') {
          const uploadDir = path.join(ROOT_DIR, 'assets', 'products', 'uploads');
          const builtInDir = path.join(ROOT_DIR, 'assets', 'products');
          const files = [];
          if (fs.existsSync(uploadDir)) {
            for (const name of fs.readdirSync(uploadDir)) {
              const full = path.join(uploadDir, name);
              const stat = fs.statSync(full);
              if (stat.isFile()) {
                files.push({ name, url: `/assets/products/uploads/${name}`, size: stat.size, custom: true, mtime: stat.mtimeMs });
              }
            }
          }
          if (fs.existsSync(builtInDir)) {
            for (const name of fs.readdirSync(builtInDir)) {
              const full = path.join(builtInDir, name);
              const stat = fs.statSync(full);
              if (stat.isFile()) {
                files.push({ name, url: `/assets/products/${name}`, size: stat.size, custom: false, mtime: stat.mtimeMs });
              }
            }
          }
          files.sort((a, b) => (b.custom ? 1 : 0) - (a.custom ? 1 : 0) || b.mtime - a.mtime);
          sendJson(res, 200, { files });
          return;
        }

        const mediaDelMatch = pathname.match(/^\/api\/admin\/media\/([^/]+)$/);
        if (method === 'DELETE' && mediaDelMatch) {
          const safeName = path.basename(decodeURIComponent(mediaDelMatch[1]));
          const target = path.join(ROOT_DIR, 'assets', 'products', 'uploads', safeName);
          if (!fs.existsSync(target)) {
            sendJson(res, 404, { error: 'Uploaded file not found' });
            return;
          }
          fs.unlinkSync(target);
          sendJson(res, 200, { ok: true });
          return;
        }

        if (method === 'POST' && pathname === '/api/admin/banners') {
          const body = await readJsonBody(req);
          const banner = storeDb.saveBanner(null, body);
          sendJson(res, 201, { banner });
          return;
        }

        const adminBannerMatch = pathname.match(/^\/api\/admin\/banners\/(\d+)$/);
        if (method === 'PUT' && adminBannerMatch) {
          const body = await readJsonBody(req);
          const banner = storeDb.saveBanner(adminBannerMatch[1], body);
          sendJson(res, 200, { banner });
          return;
        }
        if (method === 'DELETE' && adminBannerMatch) {
          storeDb.deleteBanner(adminBannerMatch[1]);
          sendJson(res, 200, { ok: true });
          return;
        }

        if (method === 'PUT' && pathname === '/api/admin/settings') {
          const body = await readJsonBody(req);
          const settings = storeDb.updateSettings(body);
          sendJson(res, 200, { settings });
          return;
        }
      }

      sendJson(res, 404, { error: 'API endpoint not found' });
    } catch (err) {
      const status = err.message === 'Invalid JSON payload' ? 400 : 400;
      sendJson(res, status, { error: err.message || 'Server error' });
    }
  });

  server.storeDb = storeDb;
  server.on('close', () => {
    try {
      storeDb.close();
    } catch {
      // ignore double close
    }
  });

  return server;
}

if (require.main === module) {
  const port = Number(process.env.PORT) || 3000;
  const server = createAppServer();
  server.listen(port, () => {
    console.log(`ElectroHub Store running at http://localhost:${port}`);
  });
}

module.exports = { createAppServer };
