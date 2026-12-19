import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from '../src/app.js';

async function withServer(configOverrides, fn) {
  const server = createServer({ config: { nodeEnv: 'test', ...configOverrides } });
  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  try {
    await fn({ baseUrl, server });
  } finally {
    server.close();
  }
}

function extractCookie(res) {
  const setCookie = res.headers.get('set-cookie') || '';
  return setCookie.split(';')[0] || '';
}

test('auth register forces customer role, hashes with scrypt, and enforces duplicates', async () => {
  await withServer({}, async ({ baseUrl, server }) => {
    const res = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Riya Shah',
        email: 'riya@example.com',
        phone: '9876543210',
        password: 'StrongPassword@1',
        role: 'admin',
      }),
    });
    assert.equal(res.status, 201);
    const setCookie = res.headers.get('set-cookie') || '';
    assert.match(setCookie, /HttpOnly/i);
    assert.match(setCookie, /SameSite=Lax/i);

    const body = await res.json();
    assert.equal(body.user.role, 'customer');

    const stored = server.monveContext.store.findUserByEmail('riya@example.com');
    assert.ok(stored.passwordHash.startsWith('scrypt:'));
    assert.notEqual(stored.passwordHash, 'StrongPassword@1');

    const dup = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Riya Dup',
        email: 'riya@example.com',
        phone: '9876500000',
        password: 'StrongPassword@1',
      }),
    });
    assert.equal(dup.status, 409);
  });
});

test('cookie auth, OTP login, password reset, and strict admin RBAC', async () => {
  await withServer({}, async ({ baseUrl }) => {
    const unauthMe = await fetch(`${baseUrl}/api/auth/me`);
    assert.equal(unauthMe.status, 401);

    // Customer login
    const custLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: 'aarav@monve.studio', password: 'Monve@123' }),
    });
    assert.equal(custLogin.status, 200);
    const custCookie = extractCookie(custLogin);

    const meRes = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Cookie: custCookie },
    });
    assert.equal(meRes.status, 200);
    assert.equal((await meRes.json()).user.email, 'aarav@monve.studio');

    // Customer blocked from admin route
    const custAdmin = await fetch(`${baseUrl}/api/admin/metrics`, {
      headers: { Cookie: custCookie },
    });
    assert.equal(custAdmin.status, 403);

    // Admin login & access
    const adminLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: 'admin@monve.studio', password: 'Admin@123' }),
    });
    assert.equal(adminLogin.status, 200);
    const adminCookie = extractCookie(adminLogin);
    const adminMetrics = await fetch(`${baseUrl}/api/admin/metrics`, {
      headers: { Cookie: adminCookie },
    });
    assert.equal(adminMetrics.status, 200);
    assert.equal((await adminMetrics.json()).metrics.totalOrders, 1);

    // OTP flow
    const otpReq = await fetch(`${baseUrl}/api/auth/otp/request`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: '9820144102' }),
    });
    assert.equal(otpReq.status, 200);
    const { devOtp } = await otpReq.json();
    assert.match(devOtp, /^\d{6}$/);

    const badOtp = await fetch(`${baseUrl}/api/auth/otp/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: '9820144102', code: '000000' }),
    });
    assert.equal(badOtp.status, 401);

    const goodOtp = await fetch(`${baseUrl}/api/auth/otp/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: '9820144102', code: devOtp }),
    });
    assert.equal(goodOtp.status, 200);
    assert.equal((await goodOtp.json()).user.role, 'customer');

    // Password reset via OTP
    const resetOtp = await fetch(`${baseUrl}/api/auth/otp/request`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: 'aarav@monve.studio' }),
    });
    const resetCode = (await resetOtp.json()).devOtp;
    const resetRes = await fetch(`${baseUrl}/api/auth/password/reset`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        identifier: 'aarav@monve.studio',
        code: resetCode,
        newPassword: 'NewMonvePassword@2',
      }),
    });
    assert.equal(resetRes.status, 200);

    const relogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        identifier: 'aarav@monve.studio',
        password: 'NewMonvePassword@2',
      }),
    });
    assert.equal(relogin.status, 200);
  });
});

test('auth bucket rate limiter returns 429 after max attempts', async () => {
  await withServer({ authRateLimitMax: 2, rateLimitWindowMs: 60_000 }, async ({ baseUrl }) => {
    const reqInit = {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: 'aarav@monve.studio', password: 'wrong' }),
    };
    assert.equal((await fetch(`${baseUrl}/api/auth/login`, reqInit)).status, 401);
    assert.equal((await fetch(`${baseUrl}/api/auth/login`, reqInit)).status, 401);
    assert.equal((await fetch(`${baseUrl}/api/auth/login`, reqInit)).status, 429);
  });
});
