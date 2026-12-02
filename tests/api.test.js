const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { createAppServer } = require('../server');

let server;
let baseUrl;

async function request(path, options = {}) {
  const res = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    // non-JSON response
  }
  return { status: res.status, headers: res.headers, text, json };
}

function extractCookie(resHeaders) {
  const setCookie = resHeaders.get('set-cookie');
  if (!setCookie) return '';
  return setCookie.split(';')[0];
}

describe('ElectroHub Store API & Database', () => {
  before(async () => {
    server = createAppServer({ dbPath: ':memory:' });
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    const addr = server.address();
    baseUrl = `http://127.0.0.1:${addr.port}`;
  });

  after(async () => {
    await new Promise(resolve => server.close(resolve));
  });

  it('serves health check, storefront HTML, and blocks internal server files', async () => {
    const health = await request('/api/health');
    assert.equal(health.status, 200);
    assert.equal(health.json.ok, true);

    const home = await request('/');
    assert.equal(home.status, 200);
    assert.match(home.text, /ElectroHub/);

    const blocked = await request('/server.js');
    assert.equal(blocked.status, 404);

    const adminPage = await request('/admin');
    assert.equal(adminPage.status, 200);
    assert.match(adminPage.text, /ElectroHub Admin Portal/);
  });

  it('lists seeded products, supports filtering, and allows posting reviews', async () => {
    const all = await request('/api/products');
    assert.equal(all.status, 200);
    assert.equal(all.json.products.length, 23);

    const tvs = await request('/api/products?category=tvs');
    assert.equal(tvs.status, 200);
    assert.equal(tvs.json.products.length, 3);

    const fridges = await request('/api/products?category=fridges');
    assert.equal(fridges.status, 200);
    assert.equal(fridges.json.products.length, 3);

    const acs = await request('/api/products?category=ac');
    assert.equal(acs.status, 200);
    assert.equal(acs.json.products.length, 2);

    const applePhones = await request('/api/products?category=phones&brands=Apple');
    assert.equal(applePhones.status, 200);
    assert.equal(applePhones.json.products.length, 1);
    assert.equal(applePhones.json.products[0].name, 'iPhone 15 Pro Max');

    const detail = await request('/api/products/1');
    assert.equal(detail.status, 200);
    const beforeCount = detail.json.product.reviews;

    const reviewRes = await request('/api/products/1/reviews', {
      method: 'POST',
      body: JSON.stringify({ userName: 'Kojo T.', rating: 5, text: 'Super fast M3 Pro!' }),
    });
    assert.equal(reviewRes.status, 201);
    assert.equal(reviewRes.json.product.reviews, beforeCount + 1);
    assert.equal(reviewRes.json.product.reviewList[0].user, 'Kojo T.');
  });

  it('supports registration, login, profile update, addresses, and logout', async () => {
    const reg = await request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        firstName: 'Nana',
        lastName: 'Yaw',
        email: 'nana@example.com',
        phone: '+233241234567',
        password: 'Password123',
      }),
    });
    assert.equal(reg.status, 201);
    assert.equal(reg.json.user.email, 'nana@example.com');
    const cookie = extractCookie(reg.headers);
    assert.ok(cookie.includes('eh_session='));

    const dup = await request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        firstName: 'Nana',
        lastName: 'Yaw',
        email: 'nana@example.com',
        password: 'Password123',
      }),
    });
    assert.equal(dup.status, 400);

    const me = await request('/api/auth/me', { headers: { Cookie: cookie } });
    assert.equal(me.status, 200);
    assert.equal(me.json.user.firstName, 'Nana');

    const upd = await request('/api/auth/me', {
      method: 'PUT',
      headers: { Cookie: cookie },
      body: JSON.stringify({ firstName: 'Nana K.', address: 'Cantonments, Accra' }),
    });
    assert.equal(upd.status, 200);
    assert.equal(upd.json.user.firstName, 'Nana K.');

    const addrSave = await request('/api/addresses', {
      method: 'POST',
      headers: { Cookie: cookie },
      body: JSON.stringify({
        label: 'Office',
        fullName: 'Nana K. Yaw',
        phone: '+233241234567',
        region: 'Greater Accra',
        city: 'Airport Residential',
        digitalAddress: 'GA-055-1234',
        isDefault: true,
      }),
    });
    assert.equal(addrSave.status, 201);
    assert.equal(addrSave.json.addresses.length, 1);

    const out = await request('/api/auth/logout', { method: 'POST', headers: { Cookie: cookie } });
    assert.equal(out.status, 200);
  });

  it('validates promos, places transactional orders, deducts stock, and restores stock on cancel', async () => {
    const promoOk = await request('/api/promos/validate', {
      method: 'POST',
      body: JSON.stringify({ code: 'ELECTRO10', subtotal: 2000 }),
    });
    assert.equal(promoOk.status, 200);
    assert.equal(promoOk.json.discountAmount, 200);

    const promoMinFail = await request('/api/promos/validate', {
      method: 'POST',
      body: JSON.stringify({ code: 'SAVE20', subtotal: 1000 }),
    });
    assert.equal(promoMinFail.status, 400);

    const beforeProduct = await request('/api/products/14'); // Anker 65W GaN Charger (₵299, stock 50)
    const startStock = beforeProduct.json.product.stock;

    const orderRes = await request('/api/orders', {
      method: 'POST',
      body: JSON.stringify({
        items: [{ id: 14, qty: 2, color: 'Black' }],
        customerName: 'Akosua Mensah',
        customerPhone: '+233245556677',
        region: 'Greater Accra',
        city: 'Tema',
        deliveryMethod: 'express',
        paymentMethod: 'momo',
        promoCode: 'ELECTRO10',
      }),
    });
    assert.equal(orderRes.status, 201);
    const order = orderRes.json.order;
    assert.equal(order.subtotal, 598);
    assert.equal(order.discountAmount, 60); // 10% of 598 rounded
    assert.equal(order.deliveryFee, 80);
    assert.equal(order.total, 598 - 60 + 80);
    assert.equal(order.status, 'Processing');

    const afterOrderProduct = await request('/api/products/14');
    assert.equal(afterOrderProduct.json.product.stock, startStock - 2);

    // Oversell protection
    const oversell = await request('/api/orders', {
      method: 'POST',
      body: JSON.stringify({
        items: [{ id: 14, qty: 999 }],
        customerName: 'Test',
        customerPhone: '+233245556677',
        city: 'Accra',
      }),
    });
    assert.equal(oversell.status, 400);

    // Cancel restores stock
    const cancelRes = await request(`/api/orders/${order.id}/cancel`, { method: 'POST' });
    assert.equal(cancelRes.status, 200);
    assert.equal(cancelRes.json.order.status, 'Cancelled');

    const restoredProduct = await request('/api/products/14');
    assert.equal(restoredProduct.json.product.stock, startStock);
  });

  it('enforces admin role and allows managing products and order status', async () => {
    const custLogin = await request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'demo@electrohub.com.gh', password: 'Demo1234!' }),
    });
    const custCookie = extractCookie(custLogin.headers);
    const forbidden = await request('/api/admin/summary', { headers: { Cookie: custCookie } });
    assert.equal(forbidden.status, 403);

    const adminLogin = await request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'admin@electrohub.com.gh', password: 'Admin1234!' }),
    });
    assert.equal(adminLogin.status, 200);
    const adminCookie = extractCookie(adminLogin.headers);

    const created = await request('/api/admin/products', {
      method: 'POST',
      headers: { Cookie: adminCookie },
      body: JSON.stringify({
        name: 'MacBook Air M3',
        brand: 'Apple',
        category: 'laptops',
        price: 9999,
        stock: 7,
      }),
    });
    assert.equal(created.status, 201);
    assert.equal(created.json.product.name, 'MacBook Air M3');

    const statusUpdate = await request('/api/admin/orders/EH100240/status', {
      method: 'PATCH',
      headers: { Cookie: adminCookie },
      body: JSON.stringify({ status: 'Shipped' }),
    });
    assert.equal(statusUpdate.status, 200);
    assert.equal(statusUpdate.json.order.status, 'Shipped');

    // Promo creation & toggle
    const promoCreate = await request('/api/admin/promos', {
      method: 'POST',
      headers: { Cookie: adminCookie },
      body: JSON.stringify({ code: 'GHANA25', discountPct: 25, minOrder: 1000 }),
    });
    assert.equal(promoCreate.status, 201);
    assert.equal(promoCreate.json.promo.active, true);

    const promoToggle = await request('/api/admin/promos/GHANA25/toggle', {
      method: 'PATCH',
      headers: { Cookie: adminCookie },
    });
    assert.equal(promoToggle.status, 200);
    assert.equal(promoToggle.json.promo.active, false);

    // Support ticket + admin reply
    const ticketRes = await request('/api/support', {
      method: 'POST',
      headers: { Cookie: custCookie },
      body: JSON.stringify({
        name: 'Kofi Asante',
        email: 'demo@electrohub.com.gh',
        orderId: 'EH100240',
        subject: 'Delivery ETA',
        message: 'When will my AirPods arrive?',
      }),
    });
    assert.equal(ticketRes.status, 201);
    assert.equal(ticketRes.json.ticket.status, 'Open');

    const replyRes = await request(`/api/admin/support/${ticketRes.json.ticket.id}`, {
      method: 'PATCH',
      headers: { Cookie: adminCookie },
      body: JSON.stringify({ reply: 'Arriving this afternoon!', status: 'Resolved' }),
    });
    assert.equal(replyRes.status, 200);
    assert.equal(replyRes.json.ticket.status, 'Resolved');
    assert.equal(replyRes.json.ticket.adminReply, 'Arriving this afternoon!');

    // Payment config
    const payCfg = await request('/api/payments/config');
    assert.equal(payCfg.status, 200);
    assert.equal(payCfg.json.currency, 'GHS');

    // Storefront config, banners, settings, media library, & product gallery
    const sfBefore = await request('/api/storefront');
    assert.equal(sfBefore.status, 200);
    assert.ok(sfBefore.json.banners.length >= 3);

    const mediaRes = await request('/api/admin/media', { headers: { Cookie: adminCookie } });
    assert.equal(mediaRes.status, 200);
    assert.ok(mediaRes.json.files.length >= 23);

    const bannerRes = await request('/api/admin/banners', {
      method: 'POST',
      headers: { Cookie: adminCookie },
      body: JSON.stringify({
        tag: 'FLASH',
        title: 'Weekend Appliance Sale',
        subtitle: 'Up to 25% off',
        action: 'fridges',
        image: '/assets/products/lg-side-by-side-fridge.svg',
      }),
    });
    assert.equal(bannerRes.status, 201);

    const setRes = await request('/api/admin/settings', {
      method: 'PUT',
      headers: { Cookie: adminCookie },
      body: JSON.stringify({ announcement: 'New Weekend Deals Live!' }),
    });
    assert.equal(setRes.status, 200);
    assert.equal(setRes.json.settings.announcement, 'New Weekend Deals Live!');

    const galleryProd = await request('/api/admin/products', {
      method: 'POST',
      headers: { Cookie: adminCookie },
      body: JSON.stringify({
        name: 'Gallery Phone Pro',
        brand: 'Apple',
        category: 'phones',
        price: 5500,
        stock: 4,
        colors: ['Midnight', 'Starlight'],
        specs: { Storage: '256GB', Warranty: '1 Year' },
        gallery: ['/assets/products/iphone-15-pro-max.svg', '/assets/products/airpods-pro-2nd-gen.svg'],
      }),
    });
    assert.equal(galleryProd.status, 201);
    assert.equal(galleryProd.json.product.gallery.length, 2);
    assert.equal(galleryProd.json.product.specs.Storage, '256GB');
  });
});
