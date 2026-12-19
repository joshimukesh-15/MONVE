import crypto from 'node:crypto';

const SCRYPT_KEY_LENGTH = 64;

export function hashPassword(rawPassword) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(String(rawPassword), salt, SCRYPT_KEY_LENGTH).toString('hex');
  return `scrypt:${salt}:${derived}`;
}

export function verifyPassword(rawPassword, storedHash) {
  if (typeof storedHash !== 'string' || !storedHash.startsWith('scrypt:')) {
    return false;
  }
  const parts = storedHash.split(':');
  if (parts.length !== 3) return false;
  const [, salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;

  const actual = crypto.scryptSync(String(rawPassword), salt, SCRYPT_KEY_LENGTH);
  const expected = Buffer.from(expectedHex, 'hex');
  if (actual.length !== expected.length) return false;
  return crypto.timingSafeEqual(actual, expected);
}

function toBase64Url(input) {
  return Buffer.from(input)
    .toString('base64')
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replaceAll('=', '');
}

function fromBase64Url(segment) {
  const normalized = segment.replaceAll('-', '+').replaceAll('_', '/');
  const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4);
  return Buffer.from(padded, 'base64').toString('utf8');
}

function signHmacSegment(data, secret) {
  return toBase64Url(crypto.createHmac('sha256', secret).update(data).digest());
}

export function signJwt(payload, secret, ttlSeconds = 60 * 60 * 24 * 7) {
  const nowSec = Math.floor(Date.now() / 1000);
  const header = toBase64Url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = toBase64Url(
    JSON.stringify({
      ...payload,
      iat: nowSec,
      exp: nowSec + ttlSeconds,
    })
  );
  const signature = signHmacSegment(`${header}.${body}`, secret);
  return `${header}.${body}.${signature}`;
}

export function verifyJwt(token, secret) {
  if (typeof token !== 'string' || !secret) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [header, body, sig] = parts;
  const expected = signHmacSegment(`${header}.${body}`, secret);

  const actualBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expected);
  if (actualBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(actualBuf, expectedBuf)) return null;

  try {
    const parsed = JSON.parse(fromBase64Url(body));
    const nowSec = Math.floor(Date.now() / 1000);
    if (typeof parsed.exp === 'number' && parsed.exp < nowSec) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function generateOtp() {
  return String(crypto.randomInt(100000, 1000000));
}

export function hashOtp(code, secret) {
  return crypto.createHmac('sha256', secret).update(String(code)).digest('hex');
}

export function verifyOtpHash(code, storedHash, secret) {
  if (!storedHash) return false;
  const actual = Buffer.from(hashOtp(code, secret), 'hex');
  const expected = Buffer.from(storedHash, 'hex');
  if (actual.length !== expected.length) return false;
  return crypto.timingSafeEqual(actual, expected);
}

/**
 * Verifies Stripe-style (`t=...,v1=...`) or raw hex HMAC-SHA256 webhook signatures
 * against the exact raw request body bytes.
 */
export function verifyWebhookSignature(rawBody, signatureHeader, secret, toleranceSeconds = 300) {
  if (!rawBody || !signatureHeader || !secret) return false;

  const trimmed = String(signatureHeader).trim();
  let timestamp = '';
  let providedSig = trimmed;

  if (trimmed.includes('v1=')) {
    const fields = Object.fromEntries(
      trimmed.split(',').map((pair) => {
        const idx = pair.indexOf('=');
        return idx > 0 ? [pair.slice(0, idx).trim(), pair.slice(idx + 1).trim()] : ['', ''];
      })
    );
    timestamp = fields.t || '';
    providedSig = fields.v1 || '';
    if (!timestamp || !providedSig) return false;
    const age = Math.abs(Math.floor(Date.now() / 1000) - Number(timestamp));
    if (!Number.isFinite(age) || age > toleranceSeconds) return false;
  }

  const signedPayload = timestamp ? `${timestamp}.${rawBody}` : rawBody;
  const expectedHex = crypto
    .createHmac('sha256', secret)
    .update(signedPayload)
    .digest('hex');

  if (!/^[a-fA-F0-9]+$/.test(providedSig)) return false;
  const actualBuf = Buffer.from(providedSig, 'hex');
  const expectedBuf = Buffer.from(expectedHex, 'hex');
  if (actualBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}

export function createWebhookSignature(rawBody, secret, timestampSec = Math.floor(Date.now() / 1000)) {
  const sig = crypto
    .createHmac('sha256', secret)
    .update(`${timestampSec}.${rawBody}`)
    .digest('hex');
  return `t=${timestampSec},v1=${sig}`;
}

export function generateId(prefix = 'id') {
  return `${prefix}-${crypto.randomUUID()}`;
}
