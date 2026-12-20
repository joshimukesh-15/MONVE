import { encodeQrMatrix } from './qr.js';

export const UPI_APPS = [
  { id: 'gpay', name: 'Google Pay', short: 'G', handle: '@okaxis' },
  { id: 'phonepe', name: 'PhonePe', short: 'Pe', handle: '@ybl' },
  { id: 'paytm', name: 'Paytm', short: 'Py', handle: '@paytm' },
  { id: 'bhim', name: 'BHIM', short: 'BH', handle: '@upi' },
  { id: 'amazonpay', name: 'Amazon Pay UPI', short: 'Ap', handle: '@apl' },
];

export const UPI_HANDLE_SUGGESTIONS = [
  '@okaxis',
  '@okhdfcbank',
  '@ybl',
  '@ibl',
  '@paytm',
];

export const UPI_ID_PATTERN = /^[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}$/;

export function isValidUpiId(raw) {
  return UPI_ID_PATTERN.test(String(raw || '').trim());
}

export function appendUpiHandle(currentValue, handle) {
  const clean = String(currentValue || '').trim();
  const base = clean.includes('@') ? clean.slice(0, clean.indexOf('@')) : clean;
  return `${base}${handle}`;
}

export function formatCountdown(totalSeconds) {
  const clamped = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function describeUpiSelection({ upiMode, selectedAppId, upiId }) {
  if (upiMode === 'apps') {
    const app = UPI_APPS.find((entry) => entry.id === selectedAppId) || UPI_APPS[0];
    return `UPI (${app.name})`;
  }
  if (upiMode === 'id' && isValidUpiId(upiId)) {
    return `UPI (${String(upiId).trim()})`;
  }
  if (upiMode === 'qr') {
    return 'UPI (QR Scan)';
  }
  return 'UPI';
}

export function buildUpiQrPayload({ amount, ref = 'MONVE-QR', merchantVpa = '' } = {}) {
  const safeAmount = Number(amount) > 0 ? Number(amount).toFixed(2) : '0.00';
  const cleanVpa = String(merchantVpa || '').trim();
  const cleanRef = String(ref || 'MONVE-QR').replace(/[^a-zA-Z0-9-]/g, '').slice(0, 20) || 'MONVE-QR';

  if (isValidUpiId(cleanVpa)) {
    return `upi://pay?pa=${encodeURIComponent(cleanVpa)}&pn=MONVE&am=${safeAmount}&cu=INR&tn=${cleanRef}`;
  }

  return `MONVE Demo Order\nAmount: $${safeAmount}\nRef: ${cleanRef}\nNo real debit`;
}

/**
 * Generates a real, scannable ISO/IEC 18004 QR code boolean matrix.
 */
export function buildDemoQrMatrix(payload) {
  return encodeQrMatrix(String(payload || 'MONVE Demo Order'));
}
