import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getGeolocationErrorMessage,
  parseReverseGeocodeAddress,
} from './geolocation.js';

test('parseReverseGeocodeAddress extracts street, city, state, and postal code cleanly', () => {
  const parsed = parseReverseGeocodeAddress({
    address: {
      house_number: '14B',
      road: 'Pali Hill Road',
      suburb: 'Bandra West',
      city: 'Mumbai',
      state: 'Maharashtra',
      postcode: '400050',
    },
  });
  assert.deepEqual(parsed, {
    address: '14B, Pali Hill Road, Bandra West',
    city: 'Mumbai',
    state: 'Maharashtra',
    postalCode: '400050',
  });
});

test('parseReverseGeocodeAddress falls back to display_name and town when sparse', () => {
  const parsed = parseReverseGeocodeAddress({
    display_name: 'MG Road, Camp, Pune, Maharashtra, 411001, India',
    address: {
      town: 'Pune',
      state: 'Maharashtra',
      postcode: '411001',
    },
  });
  assert.equal(parsed.address, 'MG Road, Camp');
  assert.equal(parsed.city, 'Pune');
  assert.equal(parsed.postalCode, '411001');
});

test('getGeolocationErrorMessage maps permission, unavailable, and timeout codes', () => {
  assert.match(getGeolocationErrorMessage({ code: 1 }), /permission denied/i);
  assert.match(getGeolocationErrorMessage({ code: 2 }), /unavailable/i);
  assert.match(getGeolocationErrorMessage({ code: 3 }), /timed out/i);
});
