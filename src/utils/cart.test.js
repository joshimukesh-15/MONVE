import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addToCart,
  updateCartQuantity,
  removeFromCart,
  calculateCartTotals,
  filterProducts,
  validateCheckoutForm,
} from './cart.js';

const SAMPLE_PRODUCTS = [
  {
    id: 'monve-stride-01',
    name: 'Monve Stride 01',
    subtitle: 'Architectural Runner · Vibram Sole',
    category: 'shoes',
    price: 340,
    sizes: ['41', '42', '43'],
    image: '/shoe.jpg',
    description: 'Minimalist charcoal leather runner.',
  },
  {
    id: 'monve-overcoat',
    name: 'Monve Trench Overcoat',
    subtitle: 'Heavyweight Charcoal Wool',
    category: 'clothes',
    price: 680,
    sizes: ['S', 'M', 'L'],
    image: '/coat.jpg',
    description: 'Tailored architectural wool overcoat.',
  },
  {
    id: 'monve-one',
    name: 'Monve One',
    subtitle: 'Planar Magnetic Studio',
    category: 'audio',
    price: 580,
    image: '/audio.jpg',
    description: 'Flagship closed-back planar headphones.',
  },
];

test('filterProducts filters by shoes, clothes, audio, and search query', () => {
  assert.equal(filterProducts(SAMPLE_PRODUCTS, 'all', '').length, 3);
  assert.equal(filterProducts(SAMPLE_PRODUCTS, 'shoes', '').length, 1);
  assert.equal(filterProducts(SAMPLE_PRODUCTS, 'clothes', '').length, 1);
  assert.equal(filterProducts(SAMPLE_PRODUCTS, 'audio', '').length, 1);
  assert.equal(filterProducts(SAMPLE_PRODUCTS, 'all', 'overcoat').length, 1);
});

test('addToCart merges matching product + size and separates different sizes', () => {
  let cart = addToCart([], SAMPLE_PRODUCTS[0], 1, '42');
  cart = addToCart(cart, SAMPLE_PRODUCTS[0], 2, '42');
  cart = addToCart(cart, SAMPLE_PRODUCTS[0], 1, '43');

  assert.equal(cart.length, 2);
  assert.equal(cart[0].quantity, 3);
  assert.equal(cart[0].size, '42');
  assert.equal(cart[1].size, '43');
});

test('updateCartQuantity and removeFromCart adjust totals and free shipping correctly', () => {
  let cart = addToCart([], { ...SAMPLE_PRODUCTS[0], price: 150 }, 1, '41');
  let totals = calculateCartTotals(cart);
  assert.equal(totals.subtotal, 150);
  assert.equal(totals.shippingFee, 18);
  assert.equal(totals.total, 168);

  cart = updateCartQuantity(cart, cart[0].key, 1);
  totals = calculateCartTotals(cart);
  assert.equal(totals.subtotal, 300);
  assert.equal(totals.shippingFee, 0);
  assert.equal(totals.total, 300);

  cart = removeFromCart(cart, cart[0].key);
  assert.equal(cart.length, 0);
});

test('validateCheckoutForm rejects invalid fields and accepts valid entries', () => {
  const invalid = validateCheckoutForm({
    fullName: 'A',
    email: 'bad',
    address: '123',
    postalCode: '1',
  });
  assert.ok(invalid.fullName);
  assert.ok(invalid.email);
  assert.ok(invalid.address);
  assert.ok(invalid.postalCode);

  const valid = validateCheckoutForm({
    fullName: 'Kenji Takahashi',
    email: 'kenji@studio.jp',
    address: '442 Minami-Aoyama, Tokyo',
    postalCode: '107-0062',
  });
  assert.equal(Object.keys(valid).length, 0);
});
