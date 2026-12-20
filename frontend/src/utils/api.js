import { getHttpErrorMessage } from './errors.js';

const API_BASE = (import.meta.env?.VITE_API_BASE_URL || '').replace(/\/$/, '');

export class ApiHttpError extends Error {
  constructor(status, code, message, details = null) {
    super(getHttpErrorMessage(status, message));
    this.name = 'ApiHttpError';
    this.status = status;
    this.code = code || 'HTTP_ERROR';
    this.details = details;
  }
}

export class ApiNetworkError extends Error {
  constructor(
    message = 'Unable to connect to the server right now. Check your connection and try again.'
  ) {
    super(message);
    this.name = 'ApiNetworkError';
  }
}

export function buildApiUrl(path) {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${API_BASE}${normalized}`;
}

export async function apiRequest(path, { method = 'GET', body, headers = {}, signal } = {}) {
  const reqHeaders = { ...headers };
  if (body !== undefined && !reqHeaders['Content-Type']) {
    reqHeaders['Content-Type'] = 'application/json';
  }

  let response;
  try {
    response = await fetch(buildApiUrl(path), {
      method,
      headers: reqHeaders,
      credentials: 'include',
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch {
    throw new ApiNetworkError(
      'Unable to connect to the server right now. Check your connection or confirm the server is running, then try again.'
    );
  }

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json')
    ? await response.json().catch(() => ({}))
    : {};

  if (!response.ok) {
    throw new ApiHttpError(
      response.status,
      data.code || 'HTTP_ERROR',
      getHttpErrorMessage(response.status, data.error),
      data.details || null
    );
  }

  return data;
}

export function generateIdempotencyKey(prefix = 'order') {
  if (globalThis.crypto?.randomUUID) {
    return `${prefix}-${globalThis.crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export const monveApi = {
  health: () => apiRequest('/api/health'),

  auth: {
    register: (payload) => apiRequest('/api/auth/register', { method: 'POST', body: payload }),
    login: (payload) => apiRequest('/api/auth/login', { method: 'POST', body: payload }),
    logout: () => apiRequest('/api/auth/logout', { method: 'POST' }),
    me: () => apiRequest('/api/auth/me'),
    requestOtp: (identifier) =>
      apiRequest('/api/auth/otp/request', { method: 'POST', body: { identifier } }),
    verifyOtp: (identifier, code) =>
      apiRequest('/api/auth/otp/verify', { method: 'POST', body: { identifier, code } }),
    resetPassword: (payload) =>
      apiRequest('/api/auth/password/reset', { method: 'POST', body: payload }),
  },

  catalog: {
    listProducts: (query = '') =>
      apiRequest(`/api/products${query ? `?${query}` : ''}`),
    getProduct: (productId) => apiRequest(`/api/products/${encodeURIComponent(productId)}`),
    addReview: (productId, payload) =>
      apiRequest(`/api/products/${encodeURIComponent(productId)}/reviews`, {
        method: 'POST',
        body: payload,
      }),
    createRestockAlert: (productId, payload) =>
      apiRequest(`/api/products/${encodeURIComponent(productId)}/restock-alerts`, {
        method: 'POST',
        body: payload,
      }),
    quoteCoupon: (code, subtotalCents) =>
      apiRequest('/api/coupons/quote', { method: 'POST', body: { code, subtotalCents } }),
  },

  account: {
    getWishlist: () => apiRequest('/api/wishlist'),
    toggleWishlist: (productId) =>
      apiRequest('/api/wishlist/toggle', { method: 'POST', body: { productId } }),
    listAddresses: () => apiRequest('/api/addresses'),
    createAddress: (payload) =>
      apiRequest('/api/addresses', { method: 'POST', body: payload }),
    setDefaultAddress: (addressId) =>
      apiRequest(`/api/addresses/${encodeURIComponent(addressId)}/default`, { method: 'PATCH' }),
    deleteAddress: (addressId) =>
      apiRequest(`/api/addresses/${encodeURIComponent(addressId)}`, { method: 'DELETE' }),
  },

  orders: {
    list: () => apiRequest('/api/orders'),
    get: (orderId) => apiRequest(`/api/orders/${encodeURIComponent(orderId)}`),
    create: (payload, idempotencyKey = generateIdempotencyKey()) =>
      apiRequest('/api/orders', {
        method: 'POST',
        body: payload,
        headers: { 'Idempotency-Key': idempotencyKey },
      }),
    cancel: (orderId, reason) =>
      apiRequest(`/api/orders/${encodeURIComponent(orderId)}/cancel`, {
        method: 'POST',
        body: { reason },
      }),
    requestReturn: (orderId, reason) =>
      apiRequest(`/api/orders/${encodeURIComponent(orderId)}/return`, {
        method: 'POST',
        body: { reason },
      }),
  },

  admin: {
    metrics: () => apiRequest('/api/admin/metrics'),
    restockAlerts: () => apiRequest('/api/admin/restock-alerts'),
    updateInventory: (productId, size, quantity) =>
      apiRequest(`/api/admin/inventory/${encodeURIComponent(productId)}`, {
        method: 'PATCH',
        body: { size, quantity },
      }),
    updateOrderStatus: (orderId, status) =>
      apiRequest(`/api/admin/orders/${encodeURIComponent(orderId)}/status`, {
        method: 'PATCH',
        body: { status },
      }),
  },
};
