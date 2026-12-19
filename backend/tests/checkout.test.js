import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from '../src/app.js';
import { createWebhookSignature } from '../src/utils/crypto.js';

const WEBHOOK_SECRET = 'whsec_test_secret_123456';

async function withServer(fn) {
  const server = createServer({ config: { nodeEnv: 'test', webhookSecret: WEBHOOK_SECRET } });
  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  try {
    await fn({ baseUrl, server });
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

const VALID_ADDRESS = {
  fullName: 'Aarav Mehta',
  phone: '9820144102',
  address: '14B Pali Hill Road, Bandra West',
  city: 'Mumbai',
  state: 'Maharashtra',
  postalCode: '400050',
};

test('concurrent checkouts never oversell the last unit of Size 43', async () => {
  await withServer(async ({ baseUrl, server }) => {
    const cookie = await loginCookie(baseUrl, 'aarav@monve.studio', 'Monve@123');

    // Seed stock for monve-stride-01 size 43 is exactly 1
    const attempts = Array.from({ length: 10 }, (_, idx) =>
      fetch(`${baseUrl}/api/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Cookie: cookie,
          'Idempotency-Key': `race-key-${idx}`,
        },
        body: JSON.stringify({
          items: [{ productId: 'monve-stride-01', size: '43', quantity: 1 }],
          address: VALID_ADDRESS,
        }),
      })
    );

    const responses = await Promise.all(attempts);
    const statuses = responses.map((r) => r.status);
    const succeeded = statuses.filter((s) => s === 201).length;
    const conflicted = statuses.filter((s) => s === 409).length;

    assert.equal(succeeded, 1);
    assert.equal(conflicted, 9);

    const updated = server.monveContext.store.findProductById('monve-stride-01');
    assert.equal(updated.stockBySize['43'], 0);
  });
});

test('multi-item failure rolls back earlier stock decrements atomically', async () => {
  await withServer(async ({ baseUrl, server }) => {
    const cookie = await loginCookie(baseUrl, 'aarav@monve.studio', 'Monve@123');
    const before = server.monveContext.store.findProductById('monve-stride-01').stockBySize['42'];

    const res = await fetch(`${baseUrl}/api/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: JSON.stringify({
        items: [
          { productId: 'monve-stride-01', size: '42', quantity: 2 },
          { productId: 'monve-stride-01', size: '44', quantity: 1 }, // 0 stock
        ],
        address: VALID_ADDRESS,
      }),
    });

    assert.equal(res.status, 409);
    const after = server.monveContext.store.findProductById('monve-stride-01').stockBySize['42'];
    assert.equal(after, before);
  });
});

test('idempotency replay, server-side price integrity, cancel restock, and signed webhooks', async () => {
  await withServer(async ({ baseUrl, server }) => {
    const cookie = await loginCookie(baseUrl, 'aarav@monve.studio', 'Monve@123');
    const stockBefore = server.monveContext.store.findProductById('monve-one').stock;

    // Client tries to spoof price to $1 and total to $1
    const payload = {
      items: [{ productId: 'monve-one', quantity: 1, price: 1 }],
      address: VALID_ADDRESS,
      couponCode: 'MONVE10',
      total: 1,
    };

    const first = await fetch(`${baseUrl}/api/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: cookie,
        'Idempotency-Key': 'idem-order-123',
      },
      body: JSON.stringify(payload),
    });
    assert.equal(first.status, 201);
    assert.equal(first.headers.get('x-idempotency-replayed'), 'false');
    const firstBody = await first.json();
    assert.equal(firstBody.order.subtotalCents, 58_000);
    assert.equal(firstBody.order.discountCents, 5_800);
    assert.equal(firstBody.order.shippingCents, 0);
    assert.equal(firstBody.order.totalCents, 52_200);

    // Duplicate retry with same Idempotency-Key replays exact order without double-charging stock
    const replay = await fetch(`${baseUrl}/api/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: cookie,
        'Idempotency-Key': 'idem-order-123',
      },
      body: JSON.stringify(payload),
    });
    assert.equal(replay.status, 201);
    assert.equal(replay.headers.get('x-idempotency-replayed'), 'true');
    const replayBody = await replay.json();
    assert.equal(replayBody.order.id, firstBody.order.id);
    assert.equal(
      server.monveContext.store.findProductById('monve-one').stock,
      stockBefore - 1
    );

    // Signed payment webhook (reject bad signature, accept valid, deduplicate replay)
    const rawEvent = JSON.stringify({
      id: 'evt_test_001',
      type: 'payment.succeeded',
      data: { orderId: firstBody.order.id },
    });

    const badWebhook = await fetch(`${baseUrl}/api/webhooks/payments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Stripe-Signature': 't=123,v1=deadbeef',
      },
      body: rawEvent,
    });
    assert.equal(badWebhook.status, 401);

    const validSig = createWebhookSignature(rawEvent, WEBHOOK_SECRET);
    const goodWebhook = await fetch(`${baseUrl}/api/webhooks/payments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Stripe-Signature': validSig,
      },
      body: rawEvent,
    });
    assert.equal(goodWebhook.status, 200);
    const goodBody = await goodWebhook.json();
    assert.equal(goodBody.paymentStatus, 'paid');
    assert.equal(goodBody.duplicate, false);

    const dupWebhook = await fetch(`${baseUrl}/api/webhooks/payments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Stripe-Signature': validSig,
      },
      body: rawEvent,
    });
    assert.equal((await dupWebhook.json()).duplicate, true);

    // Cancelling the order atomically restores stock
    const cancelRes = await fetch(`${baseUrl}/api/orders/${firstBody.order.id}/cancel`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: JSON.stringify({ reason: 'Ordered wrong finish' }),
    });
    assert.equal(cancelRes.status, 200);
    assert.equal((await cancelRes.json()).order.status, 'Cancelled');
    assert.equal(
      server.monveContext.store.findProductById('monve-one').stock,
      stockBefore
    );
  });
});
