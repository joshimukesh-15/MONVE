import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getFriendlyErrorInfo,
  getHttpErrorMessage,
  isChunkLoadError,
  isNetworkError,
} from './errors.js';

test('getFriendlyErrorInfo hides raw Vite dynamic import URLs', () => {
  const err = new TypeError(
    'Failed to fetch dynamically imported module: http://localhost:3000/src/pages/OrdersPage.jsx'
  );
  assert.equal(isChunkLoadError(err), true);
  const info = getFriendlyErrorInfo(err);
  assert.equal(info.kind, 'chunk');
  assert.equal(info.title, 'Page unavailable');
  assert.doesNotMatch(info.message, /localhost|OrdersPage\.jsx|http:\/\//i);
});

test('getFriendlyErrorInfo handles offline network errors cleanly', () => {
  const err = new TypeError('Failed to fetch');
  assert.equal(isNetworkError(err), true);
  const info = getFriendlyErrorInfo(err);
  assert.equal(info.kind, 'network');
  assert.match(info.message, /server|connection/i);
});

test('getHttpErrorMessage preserves safe validation messages and sanitizes internal 500s', () => {
  assert.equal(
    getHttpErrorMessage(401, 'Incorrect email/phone or password.'),
    'Incorrect email/phone or password.'
  );
  assert.doesNotMatch(
    getHttpErrorMessage(500, 'Internal server error'),
    /^internal server error$/i
  );
  assert.match(
    getHttpErrorMessage(503, 'Request failed with status 503'),
    /offline or unavailable/i
  );
  assert.match(getHttpErrorMessage(429, ''), /too many attempts/i);
});
