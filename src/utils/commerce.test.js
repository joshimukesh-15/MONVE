import test from 'node:test';
import assert from 'node:assert/strict';
import {
  advanceOrderStatus,
  applyCoupon,
  applyInventoryOverrides,
  calculateDiscountedTotals,
  cancelOrderRecord,
  computeAdminMetrics,
  computeRatingBreakdown,
  createOrderRecord,
  estimateDeliveryByPincode,
  filterAndSortProducts,
  getAvailableStock,
  pushRecentlyViewed,
  requestReturnRecord,
  setOrderStatus,
  toggleWishlistItem,
  updateInventoryOverride,
} from './commerce.js';

const MOCK_CATALOG = [
  {
    id: 'shoe-a',
    name: 'Apex Runner',
    subtitle: 'Carbon Knit',
    description: 'Breathable running shoe.',
    category: 'shoes',
    price: 365,
    rating: 4.9,
    sizes: ['41', '42', '43'],
    stockBySize: { '41': 0, '42': 2, '43': 4 },
  },
  {
    id: 'pant-b',
    name: 'Cargo Pant',
    subtitle: 'Matte Twill',
    description: 'Wide taper trouser.',
    category: 'clothes',
    price: 220,
    rating: 4.6,
    sizes: ['M', 'L'],
    stockBySize: { M: 0, L: 0 },
  },
  {
    id: 'audio-c',
    name: 'Studio Open',
    subtitle: 'Planar Copper',
    description: 'Reference open back.',
    category: 'audio',
    price: 740,
    rating: 4.8,
    stock: 3,
  },
];

test('applyCoupon validates thresholds and calculates discounts accurately', () => {
  const low = applyCoupon('WELCOME50', 250);
  assert.equal(low.valid, false);

  const pct = applyCoupon('monve10', 300);
  assert.equal(pct.valid, true);
  assert.equal(pct.discount, 30);

  const ship = applyCoupon('FREESHIP', 150);
  assert.equal(ship.valid, true);
  assert.equal(ship.freeShipping, true);

  const invalid = applyCoupon('NOPE', 500);
  assert.equal(invalid.valid, false);
});

test('calculateDiscountedTotals adjusts shipping fee after discount', () => {
  const items = [{ price: 320, quantity: 1 }];
  const totals = calculateDiscountedTotals(items, 'MONVE10');
  assert.equal(totals.subtotal, 320);
  assert.equal(totals.discount, 32);
  // 288 < 300 threshold so standard shipping applies
  assert.equal(totals.shippingFee, 18);
  assert.equal(totals.total, 306);
});

test('filterAndSortProducts handles multi-facet filtering and sorting', () => {
  assert.equal(filterAndSortProducts(MOCK_CATALOG, { inStockOnly: true }).length, 2);
  assert.equal(filterAndSortProducts(MOCK_CATALOG, { sizes: ['42'] }).length, 1);
  assert.equal(filterAndSortProducts(MOCK_CATALOG, { maxPrice: 400 }).length, 2);

  const byPriceAsc = filterAndSortProducts(MOCK_CATALOG, { sortBy: 'price-asc' });
  assert.equal(byPriceAsc[0].id, 'pant-b');
  const byRating = filterAndSortProducts(MOCK_CATALOG, { sortBy: 'rating-desc' });
  assert.equal(byRating[0].id, 'shoe-a');
});

test('getAvailableStock returns per-size and scalar inventory accurately', () => {
  assert.equal(getAvailableStock(MOCK_CATALOG[0], '41'), 0);
  assert.equal(getAvailableStock(MOCK_CATALOG[0], '42'), 2);
  assert.equal(getAvailableStock(MOCK_CATALOG[2]), 3);
});

test('estimateDeliveryByPincode handles Indian metro, international, and invalid codes', () => {
  const metro = estimateDeliveryByPincode('400050');
  assert.equal(metro.valid, true);
  assert.equal(metro.codEligible, true);

  const intl = estimateDeliveryByPincode('94107');
  assert.equal(intl.valid, true);
  assert.equal(intl.codEligible, false);

  assert.equal(estimateDeliveryByPincode('abc').valid, false);
});

test('wishlist, recently viewed, and ratings helpers work immutably', () => {
  let wl = toggleWishlistItem([], 'a');
  wl = toggleWishlistItem(wl, 'b');
  assert.deepEqual(wl, ['b', 'a']);
  wl = toggleWishlistItem(wl, 'a');
  assert.deepEqual(wl, ['b']);

  const rv = pushRecentlyViewed(['a', 'b', 'c'], 'b', 3);
  assert.deepEqual(rv, ['b', 'a', 'c']);

  const stats = computeRatingBreakdown([{ rating: 5 }, { rating: 4 }], [{ rating: 5 }]);
  assert.equal(stats.total, 3);
  assert.equal(stats.average, 4.7);
  assert.equal(stats.counts[5], 2);
});

test('order lifecycle advances, cancels before shipment, and requests return after delivery', () => {
  const totals = calculateDiscountedTotals([{ price: 340, quantity: 1 }], 'FREESHIP');
  let order = createOrderRecord({
    items: [{ key: 'k', productId: 'shoe-a', name: 'Apex', size: '42', price: 340, quantity: 1 }],
    address: { fullName: 'Test User' },
    paymentMethod: 'Card (Test Mode)',
    totals,
  });
  assert.equal(order.status, 'Placed');
  const cancelled = cancelOrderRecord(order, 'Ordered wrong size');
  assert.equal(cancelled.status, 'Cancelled');

  order = advanceOrderStatus(order);
  assert.equal(order.status, 'Packed');
  order = advanceOrderStatus(order);
  assert.equal(order.status, 'Shipped');
  assert.equal(cancelOrderRecord(order).status, 'Shipped');
  order = advanceOrderStatus(order);
  assert.equal(order.status, 'Delivered');
  order = requestReturnRecord(order, 'Need size 43');
  assert.equal(order.status, 'Return Requested');
});

test('admin inventory overrides and revenue metrics calculate accurately', () => {
  const updatedOverrides = updateInventoryOverride({}, MOCK_CATALOG[0], '42', 9);
  const adjusted = applyInventoryOverrides(MOCK_CATALOG, updatedOverrides);
  assert.equal(getAvailableStock(adjusted[0], '42'), 9);

  const scalarOverrides = updateInventoryOverride(updatedOverrides, MOCK_CATALOG[2], '', 1);
  const adjustedScalar = applyInventoryOverrides(MOCK_CATALOG, scalarOverrides);
  assert.equal(getAvailableStock(adjustedScalar[2]), 1);

  const orders = [
    {
      id: 'O1',
      status: 'Shipped',
      total: 365,
      items: [{ productId: 'shoe-a', price: 365, quantity: 1 }],
    },
    {
      id: 'O2',
      status: 'Cancelled',
      total: 220,
      items: [{ productId: 'pant-b', price: 220, quantity: 1 }],
    },
  ];
  const metrics = computeAdminMetrics(adjustedScalar, orders);
  assert.equal(metrics.totalRevenue, 365);
  assert.equal(metrics.revenueByCategory.shoes, 365);
  assert.equal(metrics.revenueByCategory.clothes, 0);
  assert.equal(metrics.totalOrders, 2);
  assert.equal(setOrderStatus(orders[0], 'Delivered').status, 'Delivered');
});
