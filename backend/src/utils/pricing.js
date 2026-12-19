import { AppError } from './errors.js';

export function evaluateCoupon(coupon, subtotalCents, rawCode) {
  const code = String(rawCode || '').trim().toUpperCase();
  if (!code) {
    return { valid: false, error: 'Enter a promo code.', discountCents: 0, freeShipping: false, coupon: null };
  }
  if (!coupon || !coupon.active) {
    return {
      valid: false,
      error: `Code "${code}" was not recognized.`,
      discountCents: 0,
      freeShipping: false,
      coupon: null,
    };
  }
  if (coupon.expiresAt && new Date(coupon.expiresAt).getTime() < Date.now()) {
    return {
      valid: false,
      error: `Code "${code}" has expired.`,
      discountCents: 0,
      freeShipping: false,
      coupon: null,
    };
  }
  if (subtotalCents < coupon.minSubtotalCents) {
    const remainingDollars = Math.ceil((coupon.minSubtotalCents - subtotalCents) / 100);
    return {
      valid: false,
      error: `Add $${remainingDollars.toLocaleString('en-US')} more to apply ${coupon.code}.`,
      discountCents: 0,
      freeShipping: false,
      coupon: null,
    };
  }

  let discountCents = 0;
  let freeShipping = false;
  if (coupon.type === 'percent') {
    discountCents = Math.round((subtotalCents * coupon.value) / 100);
  } else if (coupon.type === 'fixed') {
    discountCents = Math.min(subtotalCents, coupon.value);
  } else if (coupon.type === 'shipping') {
    freeShipping = true;
  }

  return {
    valid: true,
    error: '',
    discountCents,
    freeShipping,
    coupon,
  };
}

/**
 * Authoritative server-side total calculation in integer cents.
 * Always derives line prices strictly from the database product record.
 */
export function calculateOrderTotals({
  lineItems,
  couponRecord = null,
  couponCode = '',
  freeShippingThresholdCents = 30_000,
  standardShippingFeeCents = 1_800,
}) {
  if (!Array.isArray(lineItems) || lineItems.length === 0) {
    throw new AppError(400, 'EMPTY_ORDER', 'Order must include at least one item.');
  }

  const subtotalCents = lineItems.reduce(
    (sum, item) => sum + item.unitPriceCents * item.quantity,
    0
  );

  let discountCents = 0;
  let freeShipping = false;
  let appliedCouponCode = '';

  if (String(couponCode || '').trim()) {
    const couponEval = evaluateCoupon(couponRecord, subtotalCents, couponCode);
    if (!couponEval.valid) {
      throw new AppError(400, 'INVALID_COUPON', couponEval.error);
    }
    discountCents = couponEval.discountCents;
    freeShipping = couponEval.freeShipping;
    appliedCouponCode = couponEval.coupon.code;
  }

  const discountedSubtotalCents = Math.max(0, subtotalCents - discountCents);
  const shippingCents =
    discountedSubtotalCents === 0 ||
    discountedSubtotalCents >= freeShippingThresholdCents ||
    freeShipping
      ? 0
      : standardShippingFeeCents;

  const totalCents = discountedSubtotalCents + shippingCents;

  return {
    subtotalCents,
    discountCents,
    shippingCents,
    totalCents,
    couponCode: appliedCouponCode,
  };
}

export function centsToDollars(cents) {
  return Number((cents / 100).toFixed(2));
}
