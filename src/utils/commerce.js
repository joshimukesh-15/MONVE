import { FREE_SHIPPING_THRESHOLD, STANDARD_SHIPPING_FEE } from './cart.js';

export const COUPONS = [
  {
    code: 'MONVE10',
    type: 'percent',
    value: 10,
    minSubtotal: 200,
    description: '10% off orders of $200 or more',
  },
  {
    code: 'WELCOME50',
    type: 'fixed',
    value: 50,
    minSubtotal: 400,
    description: '$50 off orders of $400 or more',
  },
  {
    code: 'ARCHIVE15',
    type: 'percent',
    value: 15,
    minSubtotal: 650,
    description: '15% off archival orders of $650+',
  },
  {
    code: 'FREESHIP',
    type: 'shipping',
    value: 0,
    minSubtotal: 0,
    description: 'Complimentary insured express shipping',
  },
];

export const ORDER_STATUS_STEPS = ['Placed', 'Packed', 'Shipped', 'Delivered'];

export const FOOTWEAR_SIZE_GUIDE = [
  { eu: '40', us: '7', uk: '6', cm: '25.2' },
  { eu: '41', us: '8', uk: '7', cm: '26.0' },
  { eu: '42', us: '9', uk: '8', cm: '26.8' },
  { eu: '43', us: '10', uk: '9', cm: '27.6' },
  { eu: '44', us: '11', uk: '10', cm: '28.4' },
];

export const APPAREL_SIZE_GUIDE = [
  { size: 'S', chest: '36–38"', shoulder: '17.5"', length: '27.0"', waist: '29–30"' },
  { size: 'M', chest: '39–40"', shoulder: '18.3"', length: '27.8"', waist: '31–32"' },
  { size: 'L', chest: '41–43"', shoulder: '19.1"', length: '28.6"', waist: '33–34"' },
  { size: 'XL', chest: '44–46"', shoulder: '19.9"', length: '29.4"', waist: '35–37"' },
];

export const SEED_ADDRESSES = [
  {
    id: 'addr-default-1',
    label: 'Home',
    fullName: 'Aarav Mehta',
    phone: '+91 98201 44102',
    email: 'aarav.mehta@monve.studio',
    address: '14B Pali Hill Road, Bandra West',
    city: 'Mumbai',
    state: 'Maharashtra',
    postalCode: '400050',
    isDefault: true,
  },
  {
    id: 'addr-default-2',
    label: 'Studio',
    fullName: 'Aarav Mehta',
    phone: '+91 98201 44102',
    email: 'aarav.mehta@monve.studio',
    address: '48 Indiranagar 100 Feet Rd',
    city: 'Bengaluru',
    state: 'Karnataka',
    postalCode: '560038',
    isDefault: false,
  },
];

export const SEED_ORDERS = [
  {
    id: 'MON-2481',
    createdAt: '2026-12-08T10:15:00.000Z',
    status: 'Delivered',
    statusHistory: [
      { status: 'Placed', date: '2026-12-08T10:15:00.000Z' },
      { status: 'Packed', date: '2026-12-09T09:00:00.000Z' },
      { status: 'Shipped', date: '2026-12-10T14:20:00.000Z' },
      { status: 'Delivered', date: '2026-12-12T17:45:00.000Z' },
    ],
    items: [
      {
        key: 'monve-stride-01::42',
        productId: 'monve-stride-01',
        name: 'Monve Stride 01',
        subtitle: 'Architectural Runner · Charcoal Calfskin & Bone Suede',
        size: '42',
        price: 340,
        quantity: 1,
        image: '/src/assets/images/monve_shoe_runner.jpg',
      },
      {
        key: 'monve-articulated-cargo::L',
        productId: 'monve-articulated-cargo',
        name: 'Monve Articulated Cargo',
        subtitle: 'Japanese Cotton-Nylon · Pleated Bellow Pocket Pant',
        size: 'L',
        price: 360,
        quantity: 1,
        image: '/src/assets/images/monve_cloth_cargo.jpg',
      },
    ],
    address: SEED_ADDRESSES[0],
    paymentMethod: 'Card (Test Mode)',
    couponCode: 'MONVE10',
    subtotal: 700,
    discount: 70,
    shippingFee: 0,
    total: 630,
    trackingId: 'MNV-EXP-991048',
  },
];

export function getAvailableStock(product, size = '') {
  if (!product) return 0;
  if (product.stockBySize && size) {
    return typeof product.stockBySize[size] === 'number'
      ? product.stockBySize[size]
      : 0;
  }
  if (product.stockBySize) {
    return Object.values(product.stockBySize).reduce((sum, n) => sum + n, 0);
  }
  return typeof product.stock === 'number' ? product.stock : 8;
}

export function isProductInStock(product) {
  return getAvailableStock(product) > 0;
}

export function getStockLabel(qty) {
  if (qty <= 0) return { label: 'Out of stock', tone: 'out' };
  if (qty <= 2) return { label: `Only ${qty} left`, tone: 'low' };
  return { label: 'In stock', tone: 'ok' };
}

export function applyCoupon(rawCode, subtotal) {
  const code = String(rawCode || '').trim().toUpperCase();
  if (!code) {
    return { valid: false, error: 'Enter a promo code.', discount: 0, freeShipping: false, coupon: null };
  }
  const coupon = COUPONS.find((entry) => entry.code === code);
  if (!coupon) {
    return {
      valid: false,
      error: `Code "${code}" was not recognized. Try MONVE10, WELCOME50, ARCHIVE15, or FREESHIP.`,
      discount: 0,
      freeShipping: false,
      coupon: null,
    };
  }
  if (subtotal < coupon.minSubtotal) {
    return {
      valid: false,
      error: `Add $${(coupon.minSubtotal - subtotal).toLocaleString('en-US')} more to unlock ${coupon.code}.`,
      discount: 0,
      freeShipping: false,
      coupon: null,
    };
  }

  let discount = 0;
  let freeShipping = false;
  if (coupon.type === 'percent') {
    discount = Math.round((subtotal * coupon.value) / 100);
  } else if (coupon.type === 'fixed') {
    discount = Math.min(subtotal, coupon.value);
  } else if (coupon.type === 'shipping') {
    freeShipping = true;
  }

  return {
    valid: true,
    error: '',
    discount,
    freeShipping,
    coupon,
  };
}

export function calculateDiscountedTotals(items, appliedCouponCode = '') {
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const couponResult = appliedCouponCode
    ? applyCoupon(appliedCouponCode, subtotal)
    : { valid: false, discount: 0, freeShipping: false, coupon: null };

  const discount = couponResult.valid ? couponResult.discount : 0;
  const discountedSubtotal = Math.max(0, subtotal - discount);
  const qualifiesFreeShipping =
    subtotal === 0 ||
    discountedSubtotal >= FREE_SHIPPING_THRESHOLD ||
    couponResult.freeShipping;
  const shippingFee = qualifiesFreeShipping ? 0 : STANDARD_SHIPPING_FEE;
  const remainingForFreeShipping = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD - discountedSubtotal
  );
  const total = discountedSubtotal + shippingFee;

  return {
    itemCount,
    subtotal,
    discount,
    appliedCoupon: couponResult.valid ? couponResult.coupon : null,
    shippingFee,
    freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
    remainingForFreeShipping,
    total,
  };
}

export function filterAndSortProducts(
  products,
  {
    category = 'all',
    query = '',
    sizes = [],
    minPrice = 0,
    maxPrice = Infinity,
    inStockOnly = false,
    sortBy = 'featured',
  } = {}
) {
  const normalizedQuery = query.trim().toLowerCase();

  const filtered = products.filter((product) => {
    if (category !== 'all' && product.category !== category) {
      return false;
    }
    if (normalizedQuery) {
      const haystack = `${product.name} ${product.subtitle} ${product.description} ${product.category} ${product.tag || ''} ${product.colorLabel || ''}`.toLowerCase();
      if (!haystack.includes(normalizedQuery)) {
        return false;
      }
    }
    if (product.price < minPrice || product.price > maxPrice) {
      return false;
    }
    if (sizes.length > 0) {
      const productSizes = product.sizes || [];
      const matchesAnySize = sizes.some((sz) => productSizes.includes(sz));
      if (!matchesAnySize) {
        return false;
      }
    }
    if (inStockOnly && !isProductInStock(product)) {
      return false;
    }
    return true;
  });

  const sorted = [...filtered];
  if (sortBy === 'price-asc') {
    sorted.sort((a, b) => a.price - b.price);
  } else if (sortBy === 'price-desc') {
    sorted.sort((a, b) => b.price - a.price);
  } else if (sortBy === 'rating-desc') {
    sorted.sort((a, b) => (b.rating || 0) - (a.rating || 0));
  }
  return sorted;
}

export function estimateDeliveryByPincode(rawPincode) {
  const cleaned = String(rawPincode || '').trim();
  const isSixDigit = /^\d{6}$/.test(cleaned);
  const isFiveDigit = /^\d{5}$/.test(cleaned);

  if (!isSixDigit && !isFiveDigit) {
    return {
      valid: false,
      error: 'Enter a valid 6-digit Indian pincode or 5-digit postal code.',
    };
  }

  const firstDigit = cleaned[0];
  let daysMin = 4;
  let daysMax = 6;
  let zone = 'Standard Insured Courier';
  let codEligible = true;

  if (isSixDigit && ['1', '4', '5', '6'].includes(firstDigit)) {
    daysMin = 2;
    daysMax = 3;
    zone = 'Metro Priority Express';
  } else if (isSixDigit && ['2', '3', '7', '8'].includes(firstDigit)) {
    daysMin = 3;
    daysMax = 5;
    zone = 'Tier-1 Air Courier';
  } else if (isFiveDigit) {
    daysMin = 4;
    daysMax = 7;
    zone = 'International Express Air';
    codEligible = false;
  }

  const etaStart = new Date(Date.now() + daysMin * 86400000);
  const etaEnd = new Date(Date.now() + daysMax * 86400000);
  const fmt = (date) =>
    date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

  return {
    valid: true,
    pincode: cleaned,
    zone,
    etaLabel: `${fmt(etaStart)} – ${fmt(etaEnd)}`,
    codEligible,
  };
}

export function computeRatingBreakdown(baseReviews = [], customReviews = []) {
  const all = [...customReviews, ...baseReviews];
  const counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  if (all.length === 0) {
    return { average: 4.8, total: 0, counts, percentages: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }, all: [] };
  }
  let sum = 0;
  all.forEach((rev) => {
    const r = Math.max(1, Math.min(5, Math.round(rev.rating)));
    counts[r] += 1;
    sum += r;
  });
  const percentages = {
    5: Math.round((counts[5] / all.length) * 100),
    4: Math.round((counts[4] / all.length) * 100),
    3: Math.round((counts[3] / all.length) * 100),
    2: Math.round((counts[2] / all.length) * 100),
    1: Math.round((counts[1] / all.length) * 100),
  };
  return {
    average: Number((sum / all.length).toFixed(1)),
    total: all.length,
    counts,
    percentages,
    all,
  };
}

export function toggleWishlistItem(ids, productId) {
  if (ids.includes(productId)) {
    return ids.filter((id) => id !== productId);
  }
  return [productId, ...ids];
}

export function pushRecentlyViewed(ids, productId, limit = 6) {
  const deduped = [productId, ...ids.filter((id) => id !== productId)];
  return deduped.slice(0, limit);
}

export function createOrderRecord({
  items,
  address,
  paymentMethod,
  totals,
}) {
  const now = new Date().toISOString();
  const suffix = Math.floor(1000 + Math.random() * 9000);
  return {
    id: `MON-${suffix}`,
    createdAt: now,
    status: 'Placed',
    statusHistory: [{ status: 'Placed', date: now }],
    items: items.map((item) => ({ ...item })),
    address: { ...address },
    paymentMethod,
    couponCode: totals.appliedCoupon ? totals.appliedCoupon.code : '',
    subtotal: totals.subtotal,
    discount: totals.discount,
    shippingFee: totals.shippingFee,
    total: totals.total,
    trackingId: `MNV-EXP-${Math.floor(100000 + Math.random() * 900000)}`,
  };
}

export function advanceOrderStatus(order) {
  if (order.status === 'Cancelled' || order.status === 'Return Requested') {
    return order;
  }
  const idx = ORDER_STATUS_STEPS.indexOf(order.status);
  if (idx < 0 || idx >= ORDER_STATUS_STEPS.length - 1) {
    return order;
  }
  const nextStatus = ORDER_STATUS_STEPS[idx + 1];
  return {
    ...order,
    status: nextStatus,
    statusHistory: [
      ...(order.statusHistory || []),
      { status: nextStatus, date: new Date().toISOString() },
    ],
  };
}

export function cancelOrderRecord(order, reason = 'Changed mind') {
  if (order.status !== 'Placed' && order.status !== 'Packed') {
    return order;
  }
  return {
    ...order,
    status: 'Cancelled',
    cancelReason: reason,
    statusHistory: [
      ...(order.statusHistory || []),
      { status: 'Cancelled', date: new Date().toISOString() },
    ],
  };
}

export function requestReturnRecord(order, reason = 'Size exchange requested') {
  if (order.status !== 'Delivered') {
    return order;
  }
  return {
    ...order,
    status: 'Return Requested',
    returnReason: reason,
    statusHistory: [
      ...(order.statusHistory || []),
      { status: 'Return Requested', date: new Date().toISOString() },
    ],
  };
}

export function setOrderStatus(order, nextStatus) {
  if (!order || order.status === nextStatus) return order;
  return {
    ...order,
    status: nextStatus,
    statusHistory: [
      ...(order.statusHistory || []),
      { status: nextStatus, date: new Date().toISOString() },
    ],
  };
}

export function applyInventoryOverrides(products, overrides = {}) {
  if (!overrides || Object.keys(overrides).length === 0) return products;
  return products.map((product) => {
    const entry = overrides[product.id];
    if (!entry) return product;
    if (product.stockBySize) {
      return {
        ...product,
        stockBySize: { ...product.stockBySize, ...entry },
      };
    }
    return {
      ...product,
      stock:
        typeof entry.__scalar === 'number'
          ? Math.max(0, entry.__scalar)
          : product.stock,
    };
  });
}

export function updateInventoryOverride(overrides, product, size, nextQty) {
  const safeQty = Math.max(0, Math.floor(Number(nextQty) || 0));
  const prevEntry = overrides[product.id] || {};
  if (product.stockBySize && size) {
    return {
      ...overrides,
      [product.id]: { ...prevEntry, [size]: safeQty },
    };
  }
  return {
    ...overrides,
    [product.id]: { ...prevEntry, __scalar: safeQty },
  };
}

export function computeAdminMetrics(products = [], orders = []) {
  const validOrders = orders.filter((o) => o.status !== 'Cancelled');
  const totalRevenue = validOrders.reduce((sum, o) => sum + (o.total || 0), 0);

  const revenueByCategory = { shoes: 0, clothes: 0, audio: 0 };
  const productCategoryMap = new Map(products.map((p) => [p.id, p.category]));

  validOrders.forEach((order) => {
    (order.items || []).forEach((item) => {
      const cat = productCategoryMap.get(item.productId) || 'clothes';
      if (typeof revenueByCategory[cat] === 'number') {
        revenueByCategory[cat] += item.price * item.quantity;
      }
    });
  });

  let totalUnits = 0;
  let lowStockCount = 0;
  let outOfStockCount = 0;

  products.forEach((product) => {
    if (product.stockBySize) {
      Object.values(product.stockBySize).forEach((qty) => {
        totalUnits += qty;
        if (qty <= 0) outOfStockCount += 1;
        else if (qty <= 2) lowStockCount += 1;
      });
    } else {
      const qty = typeof product.stock === 'number' ? product.stock : 0;
      totalUnits += qty;
      if (qty <= 0) outOfStockCount += 1;
      else if (qty <= 2) lowStockCount += 1;
    }
  });

  return {
    totalRevenue,
    totalOrders: orders.length,
    activeOrders: validOrders.length,
    totalUnits,
    lowStockCount,
    outOfStockCount,
    revenueByCategory,
  };
}
