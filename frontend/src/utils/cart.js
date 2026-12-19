export const FREE_SHIPPING_THRESHOLD = 300;
export const STANDARD_SHIPPING_FEE = 18;

export function filterProducts(products, category, query) {
  const normalizedQuery = query.trim().toLowerCase();
  return products.filter((product) => {
    const matchesCategory = category === 'all' || product.category === category;
    if (!matchesCategory) {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }
    const haystack = `${product.name} ${product.subtitle} ${product.description} ${product.category}`.toLowerCase();
    return haystack.includes(normalizedQuery);
  });
}

export function buildCartItemKey(productId, size = '') {
  return size ? `${productId}::${size}` : productId;
}

export function addToCart(items, product, quantity = 1, size = '') {
  const safeQty = Math.max(1, Math.floor(quantity));
  const resolvedSize = size || (product.sizes && product.sizes[0]) || '';
  const key = buildCartItemKey(product.id, resolvedSize);
  const existing = items.find((item) => item.key === key);

  if (existing) {
    return items.map((item) =>
      item.key === key ? { ...item, quantity: item.quantity + safeQty } : item
    );
  }

  return [
    ...items,
    {
      key,
      productId: product.id,
      name: product.name,
      subtitle: product.subtitle,
      size: resolvedSize,
      price: product.price,
      quantity: safeQty,
      image: product.image,
    },
  ];
}

export function updateCartQuantity(items, key, delta) {
  return items
    .map((item) => {
      if (item.key !== key) {
        return item;
      }
      return { ...item, quantity: item.quantity + delta };
    })
    .filter((item) => item.quantity > 0);
}

export function removeFromCart(items, key) {
  return items.filter((item) => item.key !== key);
}

export function calculateCartTotals(items) {
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shippingFee =
    subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const total = subtotal + shippingFee;

  return {
    itemCount,
    subtotal,
    shippingFee,
    freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
    remainingForFreeShipping,
    total,
  };
}

export function validateCheckoutForm(form) {
  const errors = {};

  if (form.fullName.trim().length < 2) {
    errors.fullName = 'Enter your full name.';
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(form.email.trim())) {
    errors.email = 'Enter a valid email address.';
  }

  if (form.address.trim().length < 6) {
    errors.address = 'Enter a complete street address.';
  }

  if (form.postalCode.trim().length < 3) {
    errors.postalCode = 'Enter a valid postal code.';
  }

  return errors;
}

export function formatCurrency(amount) {
  return `$${amount.toLocaleString('en-US')}`;
}
