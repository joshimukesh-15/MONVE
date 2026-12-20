import test from 'node:test';
import assert from 'node:assert/strict';
import {
  appendUpiHandle,
  buildDemoQrMatrix,
  buildUpiQrPayload,
  describeUpiSelection,
  formatCountdown,
  isValidUpiId,
} from './upi.js';

test('isValidUpiId validates standard UPI IDs and rejects malformed strings', () => {
  assert.equal(isValidUpiId('aarav@okaxis'), true);
  assert.equal(isValidUpiId('meera.kapoor_1@ybl'), true);
  assert.equal(isValidUpiId('bad-id'), false);
  assert.equal(isValidUpiId('a@b'), false);
  assert.equal(isValidUpiId(''), false);
});

test('appendUpiHandle replaces any existing handle cleanly', () => {
  assert.equal(appendUpiHandle('aarav', '@okhdfcbank'), 'aarav@okhdfcbank');
  assert.equal(appendUpiHandle('aarav@ybl', '@paytm'), 'aarav@paytm');
});

test('formatCountdown and describeUpiSelection format labels cleanly', () => {
  assert.equal(formatCountdown(300), '05:00');
  assert.equal(formatCountdown(65), '01:05');
  assert.equal(formatCountdown(-4), '00:00');

  assert.equal(
    describeUpiSelection({ upiMode: 'apps', selectedAppId: 'phonepe', upiId: '' }),
    'UPI (PhonePe)'
  );
  assert.equal(
    describeUpiSelection({ upiMode: 'id', selectedAppId: 'gpay', upiId: 'aarav@okaxis' }),
    'UPI (aarav@okaxis)'
  );
  assert.equal(
    describeUpiSelection({ upiMode: 'qr', selectedAppId: 'gpay', upiId: '' }),
    'UPI (QR Scan)'
  );
});

test('buildUpiQrPayload builds safe receipt or real UPI URI when VPA is supplied', () => {
  const demo = buildUpiQrPayload({ amount: 340, ref: 'MONVE-QR-1' });
  assert.match(demo, /MONVE Demo Order/);
  assert.match(demo, /340\.00/);
  assert.doesNotMatch(demo, /^upi:\/\//);

  const live = buildUpiQrPayload({
    amount: 340,
    ref: 'MONVE-1',
    merchantVpa: 'merchant@okaxis',
  });
  assert.equal(live, 'upi://pay?pa=merchant%40okaxis&pn=MONVE&am=340.00&cu=INR&tn=MONVE-1');
});

test('buildDemoQrMatrix returns real scannable ISO QR matrix with finder corners', () => {
  const m1 = buildDemoQrMatrix('MONVE-ORDER-1');
  const m2 = buildDemoQrMatrix('MONVE-ORDER-1');
  assert.ok(m1.length >= 21 && (m1.length - 17) % 4 === 0);
  assert.equal(m1[0].length, m1.length);
  assert.deepEqual(m1, m2);
  // Top-left finder corners are dark
  assert.equal(m1[0][0], true);
  assert.equal(m1[0][6], true);
  assert.equal(m1[6][0], true);
  assert.equal(m1[3][3], true);
  assert.equal(m1[1][1], false);
  // Mandatory dark module at (size - 8, 8)
  assert.equal(m1[m1.length - 8][8], true);
});
