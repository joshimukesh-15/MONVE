import { AppError } from '../utils/errors.js';
import { generateId } from '../utils/crypto.js';
import { centsToDollars } from '../utils/pricing.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function serializeProduct(product, reviewCount = 0) {
  return {
    ...product,
    price: centsToDollars(product.priceCents),
    reviewCount,
  };
}

export function createCatalogService({ store, cache }) {
  return {
    listProducts(searchParams) {
      const category = (searchParams.get('category') || 'all').toLowerCase();
      const query = (searchParams.get('q') || '').trim().toLowerCase();
      const size = (searchParams.get('size') || '').trim();
      const maxPriceParam = searchParams.get('maxPrice');
      const maxPriceCents = maxPriceParam ? Number(maxPriceParam) * 100 : Infinity;
      const inStock = searchParams.get('inStock') === 'true' || searchParams.get('stock') === '1';
      const sort = searchParams.get('sort') || 'featured';

      const cacheKey = `catalog:list:${category}|${query}|${size}|${maxPriceCents}|${inStock}|${sort}`;
      const cached = cache.get(cacheKey);
      if (cached) {
        return { ...cached, cacheHit: true };
      }

      let items = store.listProducts().filter((product) => {
        if (category !== 'all' && product.category !== category) return false;
        if (query) {
          const hay = `${product.name} ${product.subtitle} ${product.description} ${product.category} ${product.tag || ''} ${product.colorLabel || ''}`.toLowerCase();
          if (!hay.includes(query)) return false;
        }
        if (size) {
          if (!Array.isArray(product.sizes) || !product.sizes.includes(size)) return false;
        }
        if (Number.isFinite(maxPriceCents) && product.priceCents > maxPriceCents) return false;
        if (inStock && product.stock <= 0) return false;
        return true;
      });

      if (sort === 'price-asc') {
        items.sort((a, b) => a.priceCents - b.priceCents);
      } else if (sort === 'price-desc') {
        items.sort((a, b) => b.priceCents - a.priceCents);
      } else if (sort === 'rating-desc') {
        items.sort((a, b) => (b.rating || 0) - (a.rating || 0));
      }

      const serialized = items.map((p) =>
        serializeProduct(p, store.listReviewsByProduct(p.id).length)
      );
      const payload = { items: serialized, total: serialized.length };
      cache.set(cacheKey, payload);
      return { ...payload, cacheHit: false };
    },

    getProductById(productId) {
      const cacheKey = `catalog:item:${productId}`;
      const cached = cache.get(cacheKey);
      if (cached) {
        return { ...cached, cacheHit: true };
      }

      const product = store.findProductById(productId);
      if (!product) {
        throw new AppError(404, 'PRODUCT_NOT_FOUND', 'Product not found.');
      }

      const reviews = store.listReviewsByProduct(product.id);
      const completeLook = (product.completeLookIds || [])
        .map((id) => store.findProductById(id))
        .filter(Boolean)
        .map((p) => serializeProduct(p, store.listReviewsByProduct(p.id).length));

      const payload = {
        product: serializeProduct(product, reviews.length),
        reviews,
        completeLook,
      };
      cache.set(cacheKey, payload);
      return { ...payload, cacheHit: false };
    },

    addReview(productId, user, body) {
      const product = store.findProductById(productId);
      if (!product) {
        throw new AppError(404, 'PRODUCT_NOT_FOUND', 'Product not found.');
      }

      const rating = Math.round(Number(body.rating));
      const text = String(body.body || '').trim();
      const title = String(body.title || 'Verified review').trim();
      const fit = String(body.fit || 'True to size').trim();

      if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
        throw new AppError(400, 'VALIDATION_ERROR', 'Rating must be between 1 and 5.');
      }
      if (!text) {
        throw new AppError(400, 'VALIDATION_ERROR', 'Review body cannot be empty.');
      }

      const userOrders = store.listOrdersByUser(user.id);
      const hasPurchased = userOrders.some(
        (order) =>
          order.status !== 'Cancelled' &&
          order.items.some((item) => item.productId === productId)
      );

      const review = store.insertReview(productId, {
        id: generateId('rev'),
        author: user.fullName,
        userId: user.id,
        rating,
        date: new Date().toISOString().slice(0, 10),
        verified: hasPurchased,
        fit,
        title,
        body: text,
      });

      cache.invalidatePrefix('catalog:');
      return review;
    },

    createRestockAlert(productId, body) {
      const product = store.findProductById(productId);
      if (!product) {
        throw new AppError(404, 'PRODUCT_NOT_FOUND', 'Product not found.');
      }

      const email = String(body.email || '').trim().toLowerCase();
      const size = String(body.size || 'default').trim();
      if (!EMAIL_PATTERN.test(email)) {
        throw new AppError(400, 'VALIDATION_ERROR', 'Enter a valid email address.');
      }

      return store.upsertRestockAlert({
        id: generateId('alert'),
        productId,
        size,
        email,
        createdAt: new Date().toISOString(),
      });
    },

    quoteCoupon(body) {
      const code = String(body.code || '').trim().toUpperCase();
      const subtotalCents = Math.max(0, Math.round(Number(body.subtotalCents) || 0));
      const coupon = store.findCouponByCode(code);
      if (!coupon || !coupon.active) {
        throw new AppError(404, 'INVALID_COUPON', `Code "${code}" was not recognized.`);
      }
      if (subtotalCents < coupon.minSubtotalCents) {
        const remaining = Math.ceil((coupon.minSubtotalCents - subtotalCents) / 100);
        throw new AppError(
          400,
          'COUPON_THRESHOLD_NOT_MET',
          `Add $${remaining.toLocaleString('en-US')} more to apply ${coupon.code}.`
        );
      }

      let discountCents = 0;
      let freeShipping = false;
      if (coupon.type === 'percent') discountCents = Math.round((subtotalCents * coupon.value) / 100);
      if (coupon.type === 'fixed') discountCents = Math.min(subtotalCents, coupon.value);
      if (coupon.type === 'shipping') freeShipping = true;

      return {
        code: coupon.code,
        description: coupon.description,
        discountCents,
        discount: centsToDollars(discountCents),
        freeShipping,
      };
    },
  };
}
