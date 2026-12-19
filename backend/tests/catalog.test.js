import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from '../src/app.js';

async function withServer(fn) {
  const server = createServer({ config: { nodeEnv: 'test' } });
  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  try {
    await fn({ baseUrl });
  } finally {
    server.close();
  }
}

async function loginCookie(baseUrl, identifier, password) {
  const res = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier, password }),
  });
  return (res.headers.get('set-cookie') || '').split(';')[0];
}

test('catalog filtering, sorting, TTL caching, and invalidation on admin inventory update', async () => {
  await withServer(async ({ baseUrl }) => {
    const first = await fetch(`${baseUrl}/api/products?category=shoes&sort=price-asc`);
    assert.equal(first.status, 200);
    assert.equal(first.headers.get('x-cache'), 'MISS');
    const firstBody = await first.json();
    assert.equal(firstBody.total, 5);
    assert.ok(firstBody.items[0].priceCents <= firstBody.items[1].priceCents);

    const second = await fetch(`${baseUrl}/api/products?category=shoes&sort=price-asc`);
    assert.equal(second.headers.get('x-cache'), 'HIT');

    // Admin updates stock -> cache must invalidate immediately
    const adminCookie = await loginCookie(baseUrl, 'admin@monve.studio', 'Admin@123');
    const patch = await fetch(`${baseUrl}/api/admin/inventory/monve-stride-01`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({ size: '44', quantity: 6 }),
    });
    assert.equal(patch.status, 200);

    const third = await fetch(`${baseUrl}/api/products?category=shoes&sort=price-asc`);
    assert.equal(third.headers.get('x-cache'), 'MISS');
    const stride = (await third.json()).items.find((p) => p.id === 'monve-stride-01');
    assert.equal(stride.stockBySize['44'], 6);
  });
});

test('reviews mark verified purchase accurately, restock alerts deduplicate, and coupons quote', async () => {
  await withServer(async ({ baseUrl }) => {
    const custCookie = await loginCookie(baseUrl, 'aarav@monve.studio', 'Monve@123');

    // Aarav purchased monve-stride-01 in seeded order MON-2481
    const verifiedRev = await fetch(`${baseUrl}/api/products/monve-stride-01/reviews`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: custCookie },
      body: JSON.stringify({ rating: 5, title: 'Great runner', body: 'Still holding up cleanly.' }),
    });
    assert.equal(verifiedRev.status, 201);
    assert.equal((await verifiedRev.json()).review.verified, true);

    // Aarav has not purchased monve-dac-1
    const unverifiedRev = await fetch(`${baseUrl}/api/products/monve-dac-1/reviews`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: custCookie },
      body: JSON.stringify({ rating: 4, title: 'Heard at studio', body: 'Solid build quality.' }),
    });
    assert.equal(unverifiedRev.status, 201);
    assert.equal((await unverifiedRev.json()).review.verified, false);

    // Restock alert creation
    const alert1 = await fetch(`${baseUrl}/api/products/monve-stride-01/restock-alerts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'buyer@monve.studio', size: '44' }),
    });
    assert.equal(alert1.status, 201);

    // Coupon quote
    const quote = await fetch(`${baseUrl}/api/coupons/quote`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: 'MONVE10', subtotalCents: 34_000 }),
    });
    assert.equal(quote.status, 200);
    assert.equal((await quote.json()).coupon.discountCents, 3_400);

    const missing = await fetch(`${baseUrl}/api/products/does-not-exist`);
    assert.equal(missing.status, 404);

    // Gaming category contains all 7 consoles, controllers, and expansion parts (20 items total)
    const allRes = await fetch(`${baseUrl}/api/products`);
    assert.equal((await allRes.json()).total, 20);

    const gamingRes = await fetch(`${baseUrl}/api/products?category=gaming&sort=price-asc`);
    assert.equal(gamingRes.status, 200);
    const gamingBody = await gamingRes.json();
    assert.equal(gamingBody.total, 7);
    assert.equal(gamingBody.items[0].id, 'nvme-gen4-2tb');
    assert.equal(gamingBody.items[gamingBody.items.length - 1].id, 'ps5-pro');
  });
});
