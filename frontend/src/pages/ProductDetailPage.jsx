import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  CheckCircle2,
  ChevronRight,
  Heart,
  MapPin,
  Ruler,
  ShieldCheck,
  Star,
  Truck,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { CATALOG_PRODUCTS } from '../data/catalog.js';
import { formatCurrency } from '../utils/cart.js';
import {
  APPAREL_SIZE_GUIDE,
  computeRatingBreakdown,
  estimateDeliveryByPincode,
  FOOTWEAR_SIZE_GUIDE,
  getAvailableStock,
  getStockLabel,
} from '../utils/commerce.js';
import { RecentlyViewedStrip } from '../components/RecentlyViewedStrip.jsx';
import { ResilientImage } from '../components/ResilientImage.jsx';

const STOCK_ALERT_STORAGE_KEY = 'monve_stock_alerts_v1';
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function loadStockAlerts() {
  try {
    const raw = window.localStorage.getItem(STOCK_ALERT_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveStockAlerts(alerts) {
  try {
    window.localStorage.setItem(STOCK_ALERT_STORAGE_KEY, JSON.stringify(alerts));
  } catch {
    // Ignore storage quota errors
  }
}

export default function ProductDetailPage({
  products = CATALOG_PRODUCTS,
  wishlistIds,
  recentlyViewedProducts,
  customReviewsByProduct,
  onToggleWishlist,
  onAddToCart,
  onRecordView,
  onAddReview,
  onCreateRestockAlert,
}) {
  const { productId } = useParams();
  const product = useMemo(
    () => products.find((p) => p.id === productId) || null,
    [products, productId]
  );

  const [selectedSize, setSelectedSize] = useState('');
  const [isZoomed, setIsZoomed] = useState(false);
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [pincode, setPincode] = useState('');
  const [deliveryInfo, setDeliveryInfo] = useState(null);
  const [reviewFormOpen, setReviewFormOpen] = useState(false);
  const [reviewDraft, setReviewDraft] = useState({
    author: '',
    rating: 5,
    title: '',
    body: '',
    fit: 'True to size',
  });
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [stockAlerts, setStockAlerts] = useState(loadStockAlerts);
  const [alertEmail, setAlertEmail] = useState('');
  const [alertError, setAlertError] = useState('');

  useEffect(() => {
    if (!product) return;
    onRecordView?.(product.id);
    setIsZoomed(false);
    setPanOffset({ x: 0, y: 0 });
    setAddedFeedback(false);
    if (product.sizes) {
      const firstInStock =
        product.sizes.find((sz) => getAvailableStock(product, sz) > 0) ||
        product.sizes[0];
      setSelectedSize(firstInStock);
    } else {
      setSelectedSize('');
    }
  }, [product, onRecordView]);

  if (!product) {
    return (
      <div className="max-w-[1440px] mx-auto px-6 md:px-12 py-24 text-center space-y-5">
        <p className="text-xs text-[var(--monve-accent)]">
          Product not found (404)
        </p>
        <h1 className="font-serif-display text-4xl font-semibold text-[var(--monve-text)]">
          This piece is no longer in the archive.
        </h1>
        <Link
          to="/shop"
          className="inline-flex items-center px-6 py-3 squircle-btn bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)] text-xs font-semibold"
        >
          Back to shop
        </Link>
      </div>
    );
  }

  const isSaved = wishlistIds.includes(product.id);
  const activeStock = getAvailableStock(product, selectedSize);
  const stockBadge = getStockLabel(activeStock);
  const isOutOfStock = activeStock <= 0;
  const stockAlertKey = `${product.id}:${selectedSize || 'default'}`;
  const savedAlertEmail = stockAlerts[stockAlertKey] || '';

  const handleStockAlertSubmit = (event) => {
    event.preventDefault();
    const cleaned = alertEmail.trim();
    if (!EMAIL_PATTERN.test(cleaned)) {
      setAlertError('Enter a valid email address.');
      return;
    }
    setAlertError('');
    onCreateRestockAlert?.(product.id, selectedSize || 'default', cleaned);
    const nextAlerts = { ...stockAlerts, [stockAlertKey]: cleaned };
    setStockAlerts(nextAlerts);
    saveStockAlerts(nextAlerts);
    setAlertEmail('');
  };

  const handleRemoveStockAlert = () => {
    const nextAlerts = { ...stockAlerts };
    delete nextAlerts[stockAlertKey];
    setStockAlerts(nextAlerts);
    saveStockAlerts(nextAlerts);
  };

  const productCustomReviews = customReviewsByProduct[product.id] || [];
  const ratingStats = computeRatingBreakdown(product.reviews, productCustomReviews);

  const completeLookProducts = (product.completeLookIds || [])
    .map((id) => products.find((p) => p.id === id))
    .filter(Boolean);

  const handlePincodeSubmit = (event) => {
    event.preventDefault();
    setDeliveryInfo(estimateDeliveryByPincode(pincode));
  };

  const handleImageMove = (event) => {
    if (!isZoomed) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const rx = (event.clientX - rect.left) / rect.width - 0.5;
    const ry = (event.clientY - rect.top) / rect.height - 0.5;
    setPanOffset({
      x: Math.max(-80, Math.min(80, -rx * 160)),
      y: Math.max(-80, Math.min(80, -ry * 160)),
    });
  };

  const handleReviewSubmit = (event) => {
    event.preventDefault();
    if (!reviewDraft.author.trim() || !reviewDraft.body.trim()) return;
    onAddReview(product.id, {
      id: `user-rev-${Date.now()}`,
      author: reviewDraft.author.trim(),
      rating: Number(reviewDraft.rating),
      date: new Date().toISOString().slice(0, 10),
      verified: true,
      fit: reviewDraft.fit,
      title: reviewDraft.title.trim() || 'Verified review',
      body: reviewDraft.body.trim(),
    });
    setReviewDraft({
      author: '',
      rating: 5,
      title: '',
      body: '',
      fit: 'True to size',
    });
    setReviewFormOpen(false);
  };

  const handleAddClick = () => {
    if (isOutOfStock) return;
    onAddToCart(product, 1, selectedSize);
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1400);
  };

  return (
    <div className="bg-[var(--monve-bg)] text-[var(--monve-text)]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-12 py-8 lg:py-12 space-y-14">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-[var(--monve-text-subtle)]">
          <Link to="/" className="hover:text-[var(--monve-text)]">Home</Link>
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          <Link to="/shop" className="hover:text-[var(--monve-text)]">Shop</Link>
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          <Link to={`/shop/${product.category}`} className="capitalize hover:text-[var(--monve-text)]">
            {product.category}
          </Link>
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="text-[var(--monve-text)] font-medium">{product.name}</span>
        </nav>

        {/* Primary PDP Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left: Zoomable Squircle Studio Gallery */}
          <div className="lg:col-span-7 space-y-4">
            <div
              onPointerMove={handleImageMove}
              onPointerLeave={() => {
                if (isZoomed) setPanOffset({ x: 0, y: 0 });
              }}
              onClick={() => {
                setIsZoomed((z) => !z);
                if (isZoomed) setPanOffset({ x: 0, y: 0 });
              }}
              className={`relative aspect-[4/3] w-full squircle-card bg-[var(--monve-media-bg)] border border-[var(--monve-border)] overflow-hidden select-none ${
                isZoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'
              }`}
            >
              <motion.div
                animate={{
                  scale: isZoomed ? 1.5 : 1,
                  x: isZoomed ? panOffset.x : 0,
                  y: isZoomed ? panOffset.y : 0,
                }}
                transition={{ type: 'spring', stiffness: 240, damping: 28 }}
                className="w-full h-full"
              >
                <ResilientImage
                  src={product.image}
                  alt={product.imageAlt}
                  className="w-full h-full object-cover monve-cutout-blend"
                />
              </motion.div>

              {product.tag && (
                <span className="pointer-events-none absolute top-4 left-4 px-3.5 py-1 squircle-sm bg-[var(--monve-scrim)] text-[var(--monve-scrim-text)] text-xs">
                  {product.tag}
                </span>
              )}

              <button
                type="button"
                data-testid="pdp-zoom-toggle"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsZoomed((z) => !z);
                  if (isZoomed) setPanOffset({ x: 0, y: 0 });
                }}
                className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 px-3.5 py-1.5 squircle-sm bg-[var(--monve-scrim)] text-[var(--monve-scrim-text)] border border-[var(--monve-scrim-border)] text-xs cursor-pointer"
              >
                {isZoomed ? (
                  <>
                    <ZoomOut className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>1× Studio</span>
                  </>
                ) : (
                  <>
                    <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>1.5× Detail</span>
                  </>
                )}
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3 text-xs text-[var(--monve-text-muted)]">
              <div className="p-3.5 squircle-card bg-[var(--monve-surface)] border border-[var(--monve-border)] flex items-center gap-2.5">
                <Truck className="w-4 h-4 text-[var(--monve-accent)] shrink-0" aria-hidden="true" />
                <span>Free express over $300</span>
              </div>
              <div className="p-3.5 squircle-card bg-[var(--monve-surface)] border border-[var(--monve-border)] flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[var(--monve-accent)] shrink-0" aria-hidden="true" />
                <span>30-day easy returns</span>
              </div>
              <div className="p-3.5 squircle-card bg-[var(--monve-surface)] border border-[var(--monve-border)] flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[var(--monve-accent)] shrink-0" aria-hidden="true" />
                <span>Authentic MONVE Studio</span>
              </div>
            </div>
          </div>

          {/* Right: Purchase & Spec Panel */}
          <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-[96px]">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs text-[var(--monve-accent)]">
                  {product.colorLabel}
                </span>
                <a
                  href="#reviews-section"
                  className="inline-flex items-center gap-1.5 text-xs tabular-nums text-[var(--monve-text)] hover:underline"
                >
                  <Star className="w-3.5 h-3.5 fill-[var(--monve-accent)] text-[var(--monve-accent)]" aria-hidden="true" />
                  <span>{ratingStats.average.toFixed(1)}</span>
                  <span className="text-[var(--monve-text-subtle)]">
                    ({ratingStats.total} reviews)
                  </span>
                </a>
              </div>

              <h1 className="font-serif-display text-4xl sm:text-5xl font-semibold tracking-tight leading-[1.04]">
                {product.name}
              </h1>
              <p className="text-sm text-[var(--monve-text-muted)]">
                {product.subtitle}
              </p>

              <div className="flex items-baseline gap-4 pt-2">
                <span className="tabular-nums text-3xl font-semibold text-[var(--monve-text)]">
                  {formatCurrency(product.price)}
                </span>
                <span
                  data-testid="pdp-stock-badge"
                  className={`text-xs tabular-nums font-semibold ${
                    stockBadge.tone === 'out'
                      ? 'text-[var(--monve-danger)]'
                      : stockBadge.tone === 'low'
                      ? 'text-[var(--monve-accent)]'
                      : 'text-[var(--monve-text-muted)]'
                  }`}
                >
                  {stockBadge.label}
                </span>
              </div>
            </div>

            <p className="text-sm text-[var(--monve-text-muted)] leading-relaxed">
              {product.description}
            </p>

            {/* Per-size Inventory Picker + Size Guide */}
            {product.sizes && (
              <div className="space-y-3 pt-4 border-t border-[var(--monve-border)]">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[var(--monve-text)]">
                    Select Size{' '}
                    <span className="tabular-nums font-normal text-[var(--monve-accent)] ml-1">
                      {selectedSize}
                    </span>
                  </span>
                  <button
                    type="button"
                    data-testid="size-guide-btn"
                    onClick={() => setSizeGuideOpen(true)}
                    className="inline-flex items-center gap-1.5 text-xs tabular-nums text-[var(--monve-text-muted)] hover:text-[var(--monve-accent)] underline underline-offset-4 cursor-pointer"
                  >
                    <Ruler className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Size Guide</span>
                  </button>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  {product.sizes.map((size) => {
                    const qty = getAvailableStock(product, size);
                    const isSelected = selectedSize === size;
                    const soldOut = qty <= 0;

                    return (
                      <button
                        key={size}
                        type="button"
                        data-testid={`pdp-size-${size}`}
                        onClick={() => setSelectedSize(size)}
                        aria-pressed={isSelected}
                        className={`min-w-[68px] px-3.5 py-2.5 squircle-sm border text-center transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)] border-transparent'
                            : soldOut
                            ? 'bg-[var(--monve-surface)] text-[var(--monve-text-subtle)] border-[var(--monve-border)] opacity-60 line-through'
                            : 'bg-[var(--monve-surface)] text-[var(--monve-text)] border-[var(--monve-border)] hover:border-[var(--monve-accent)]'
                        }`}
                      >
                        <div className="text-xs tabular-nums font-semibold">{size}</div>
                        <div className="text-[9px] tabular-nums opacity-80 mt-0.5">
                          {soldOut ? 'Out' : qty <= 2 ? `${qty} left` : 'Ready'}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Primary Actions */}
            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                data-testid="pdp-add-to-bag"
                disabled={isOutOfStock}
                onClick={handleAddClick}
                className={`flex-1 py-4 px-6 squircle-btn text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                  addedFeedback
                    ? 'bg-[var(--monve-text)] text-[var(--monve-bg)]'
                    : 'bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)] hover:bg-[var(--monve-btn-hover)]'
                }`}
              >
                {isOutOfStock
                  ? 'Out of Stock'
                  : addedFeedback
                  ? 'Added to Bag'
                  : `Add to Bag — ${formatCurrency(product.price)}`}
              </button>

              <button
                type="button"
                onClick={() => onToggleWishlist(product.id)}
                aria-label={isSaved ? 'Remove from wishlist' : 'Save to wishlist'}
                aria-pressed={isSaved}
                className="w-[54px] h-[54px] squircle-btn bg-[var(--monve-surface)] border border-[var(--monve-border)] flex items-center justify-center hover:border-[var(--monve-accent)] transition-colors cursor-pointer shrink-0"
              >
                <Heart
                  className={`w-5 h-5 ${
                    isSaved
                      ? 'fill-[var(--monve-accent)] text-[var(--monve-accent)]'
                      : 'text-[var(--monve-text)]'
                  }`}
                  aria-hidden="true"
                />
              </button>
            </div>

            {/* Quiet Back-in-Stock Alert (visible only when selected size is out of stock) */}
            {isOutOfStock && (
              <div
                data-testid="restock-alert-block"
                className="pt-4 border-t border-[var(--monve-border)] space-y-2.5"
              >
                {savedAlertEmail ? (
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <p
                      data-testid="restock-alert-confirmation"
                      className="text-[var(--monve-text)]"
                    >
                      We&apos;ll email {savedAlertEmail} when{' '}
                      {selectedSize ? `size ${selectedSize}` : 'this piece'} returns.
                    </p>
                    <button
                      type="button"
                      onClick={handleRemoveStockAlert}
                      className="text-[var(--monve-text-muted)] hover:text-[var(--monve-text)] underline underline-offset-4 cursor-pointer"
                    >
                      Remove alert
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleStockAlertSubmit} className="space-y-2" noValidate>
                    <label
                      htmlFor="restock-email-input"
                      className="block text-xs font-medium text-[var(--monve-text)]"
                    >
                      Notify when {selectedSize ? `size ${selectedSize}` : 'this piece'} is back in stock
                    </label>
                    <div className="flex gap-2">
                      <input
                        id="restock-email-input"
                        data-testid="restock-email-input"
                        type="email"
                        value={alertEmail}
                        onChange={(e) => {
                          setAlertEmail(e.target.value);
                          if (alertError) setAlertError('');
                        }}
                        placeholder="you@example.com"
                        className="flex-1 px-3.5 py-2 squircle-sm bg-[var(--monve-bg)] border border-[var(--monve-border)] text-xs text-[var(--monve-text)] placeholder:text-[var(--monve-text-subtle)] focus:outline-none focus:border-[var(--monve-accent)]"
                      />
                      <button
                        type="submit"
                        data-testid="restock-notify-btn"
                        className="px-4 py-2 squircle-btn bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)] text-xs font-semibold hover:bg-[var(--monve-btn-hover)] transition-colors cursor-pointer shrink-0"
                      >
                        Notify me
                      </button>
                    </div>
                    {alertError && (
                      <p
                        role="alert"
                        data-testid="restock-alert-error"
                        className="text-xs text-[var(--monve-danger)]"
                      >
                        {alertError}
                      </p>
                    )}
                  </form>
                )}
              </div>
            )}

            {/* Pincode Delivery ETA Checker */}
            <div className="p-5 squircle-card bg-[var(--monve-surface)] border border-[var(--monve-border)] space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-[var(--monve-text)]">
                <MapPin className="w-4 h-4 text-[var(--monve-accent)]" aria-hidden="true" />
                <span>Check Delivery ETA</span>
              </div>
              <form onSubmit={handlePincodeSubmit} className="flex gap-2">
                <input
                  type="text"
                  data-testid="pincode-input"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  placeholder="Enter pincode (e.g. 400050)"
                  className="flex-1 px-3.5 py-2 squircle-sm bg-[var(--monve-bg)] border border-[var(--monve-border)] text-xs tabular-nums text-[var(--monve-text)] focus:outline-none focus:border-[var(--monve-accent)]"
                />
                <button
                  type="submit"
                  data-testid="pincode-check-btn"
                  className="px-4 py-2 squircle-sm bg-[var(--monve-btn-sec-bg)] border border-[var(--monve-border-strong)] text-xs font-semibold text-[var(--monve-text)] hover:border-[var(--monve-accent)] cursor-pointer"
                >
                  Check
                </button>
              </form>
              {deliveryInfo && (
                <div
                  data-testid="pincode-result"
                  className={`text-xs leading-relaxed ${
                    deliveryInfo.valid
                      ? 'text-[var(--monve-text-muted)]'
                      : 'text-[var(--monve-danger)]'
                  }`}
                >
                  {deliveryInfo.valid ? (
                    <div className="space-y-0.5">
                      <p className="text-[var(--monve-text)] font-medium">
                        {deliveryInfo.zone}, est. {deliveryInfo.etaLabel}
                      </p>
                      <p>
                        {deliveryInfo.codEligible
                          ? 'Cash on Delivery & insured express available.'
                          : 'Prepaid international express air delivery.'}
                      </p>
                    </div>
                  ) : (
                    deliveryInfo.error
                  )}
                </div>
              )}
            </div>

            {/* Technical Specs */}
            <dl className="grid grid-cols-2 gap-4 pt-5 border-t border-[var(--monve-border)]">
              {product.specs.map((spec) => (
                <div key={spec.label} className="space-y-0.5">
                  <dt className="text-[11px] text-[var(--monve-text-subtle)]">
                    {spec.label}
                  </dt>
                  <dd className="text-xs tabular-nums font-medium text-[var(--monve-text)]">
                    {spec.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        {/* Complete the Look Cross-Category Pairings */}
        {completeLookProducts.length > 0 && (
          <section className="pt-10 border-t border-[var(--monve-border)] space-y-6">
            <div className="space-y-1">
              <p className="text-xs text-[var(--monve-accent)]">
                Pair with
              </p>
              <h2 className="font-serif-display text-3xl font-semibold text-[var(--monve-text)]">
                Complete the Look
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {completeLookProducts.map((item) => (
                <Link
                  key={item.id}
                  to={`/product/${item.id}`}
                  className="group p-3 squircle-card bg-[var(--monve-surface)] border border-[var(--monve-border)] flex items-center gap-4 hover:border-[var(--monve-accent)] transition-colors"
                >
                  <div className="w-24 h-20 squircle-media bg-[var(--monve-media-bg)] overflow-hidden shrink-0">
                    <ResilientImage
                      src={item.image}
                      alt={item.imageAlt}
                      className="w-full h-full object-cover monve-cutout-blend monve-hover-zoom"
                    />
                  </div>
                  <div className="min-w-0 space-y-1">
                    <p className="text-xs text-[var(--monve-accent)]">
                      {item.tag}
                    </p>
                    <p className="text-sm font-display font-semibold text-[var(--monve-text)] truncate">
                      {item.name}
                    </p>
                    <p className="text-xs tabular-nums text-[var(--monve-text-muted)]">
                      {formatCurrency(item.price)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Verified Ratings & Reviews */}
        <section
          id="reviews-section"
          className="pt-10 border-t border-[var(--monve-border)] space-y-8"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs text-[var(--monve-accent)]">
                Verified purchases
              </p>
              <h2 className="font-serif-display text-3xl font-semibold text-[var(--monve-text)]">
                Ratings &amp; Reviews
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setReviewFormOpen((prev) => !prev)}
              className="px-4 py-2.5 squircle-btn bg-[var(--monve-btn-sec-bg)] border border-[var(--monve-border-strong)] text-xs font-semibold text-[var(--monve-text)] hover:border-[var(--monve-accent)] cursor-pointer self-start"
            >
              {reviewFormOpen ? 'Cancel' : 'Write a Review'}
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Rating Breakdown Bars */}
            <div className="lg:col-span-4 p-6 squircle-card bg-[var(--monve-surface)] border border-[var(--monve-border)] space-y-5 h-fit">
              <div className="flex items-baseline gap-3">
                <span className="tabular-nums text-5xl font-semibold text-[var(--monve-text)]">
                  {ratingStats.average.toFixed(1)}
                </span>
                <div className="space-y-0.5">
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star
                        key={n}
                        className={`w-3.5 h-3.5 ${
                          n <= Math.round(ratingStats.average)
                            ? 'fill-[var(--monve-accent)] text-[var(--monve-accent)]'
                            : 'text-[var(--monve-border-strong)]'
                        }`}
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                  <p className="text-xs text-[var(--monve-text-subtle)]">
                    Based on {ratingStats.total} verified reviews
                  </p>
                </div>
              </div>

              <div className="space-y-2.5">
                {[5, 4, 3, 2, 1].map((star) => (
                  <div key={star} className="flex items-center gap-3 text-xs tabular-nums">
                    <span className="w-7 text-[var(--monve-text-muted)]">{star}★</span>
                    <div className="flex-1 h-2 bg-[var(--monve-media-bg)] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[var(--monve-accent)] transition-[width] duration-300"
                        style={{ width: `${ratingStats.percentages[star]}%` }}
                      />
                    </div>
                    <span className="w-9 text-right text-[var(--monve-text-subtle)]">
                      {ratingStats.counts[star]}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Review Feed & Composer */}
            <div className="lg:col-span-8 space-y-4">
              {reviewFormOpen && (
                <form
                  onSubmit={handleReviewSubmit}
                  className="p-6 squircle-card bg-[var(--monve-surface)] border border-[var(--monve-accent)] space-y-4"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      required
                      value={reviewDraft.author}
                      onChange={(e) =>
                        setReviewDraft((d) => ({ ...d, author: e.target.value }))
                      }
                      placeholder="Your name"
                      className="px-3.5 py-2 squircle-sm bg-[var(--monve-bg)] border border-[var(--monve-border)] text-xs text-[var(--monve-text)]"
                    />
                    <select
                      value={reviewDraft.rating}
                      onChange={(e) =>
                        setReviewDraft((d) => ({ ...d, rating: e.target.value }))
                      }
                      className="px-3.5 py-2 squircle-sm bg-[var(--monve-bg)] border border-[var(--monve-border)] text-xs text-[var(--monve-text)]"
                    >
                      <option value={5}>5 Stars — Exceptional</option>
                      <option value={4}>4 Stars — Very Good</option>
                      <option value={3}>3 Stars — Solid</option>
                      <option value={2}>2 Stars — Fair</option>
                      <option value={1}>1 Star — Poor</option>
                    </select>
                    <input
                      type="text"
                      value={reviewDraft.fit}
                      onChange={(e) =>
                        setReviewDraft((d) => ({ ...d, fit: e.target.value }))
                      }
                      placeholder="Fit (e.g. True to size)"
                      className="px-3.5 py-2 squircle-sm bg-[var(--monve-bg)] border border-[var(--monve-border)] text-xs text-[var(--monve-text)]"
                    />
                  </div>
                  <input
                    type="text"
                    value={reviewDraft.title}
                    onChange={(e) =>
                      setReviewDraft((d) => ({ ...d, title: e.target.value }))
                    }
                    placeholder="Headline"
                    className="w-full px-3.5 py-2 squircle-sm bg-[var(--monve-bg)] border border-[var(--monve-border)] text-xs text-[var(--monve-text)]"
                  />
                  <textarea
                    required
                    rows={3}
                    value={reviewDraft.body}
                    onChange={(e) =>
                      setReviewDraft((d) => ({ ...d, body: e.target.value }))
                    }
                    placeholder="Share build quality, sizing, or comfort notes..."
                    className="w-full px-3.5 py-2 squircle-sm bg-[var(--monve-bg)] border border-[var(--monve-border)] text-xs text-[var(--monve-text)]"
                  />
                  <button
                    type="submit"
                    className="px-5 py-2.5 squircle-btn bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)] text-xs font-semibold cursor-pointer"
                  >
                    Submit Review
                  </button>
                </form>
              )}

              {ratingStats.all.map((rev) => (
                <article
                  key={rev.id}
                  className="p-6 squircle-card bg-[var(--monve-surface)] border border-[var(--monve-border)] space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-[var(--monve-text)]">
                        {rev.author}
                      </span>
                      {rev.verified && (
                        <span className="inline-flex items-center gap-1 text-[10px] tabular-nums text-[var(--monve-accent)]">
                          <Check className="w-3 h-3" aria-hidden="true" />
                          Verified Purchase
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] tabular-nums text-[var(--monve-text-subtle)]">
                      {rev.date}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star
                          key={n}
                          className={`w-3 h-3 ${
                            n <= rev.rating
                              ? 'fill-[var(--monve-accent)] text-[var(--monve-accent)]'
                              : 'text-[var(--monve-border-strong)]'
                          }`}
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                    {rev.fit && (
                      <span className="text-[11px] tabular-nums text-[var(--monve-text-muted)]">
                        Fit: {rev.fit}
                      </span>
                    )}
                  </div>

                  <h3 className="text-sm font-semibold text-[var(--monve-text)]">
                    {rev.title}
                  </h3>
                  <p className="text-xs text-[var(--monve-text-muted)] leading-relaxed">
                    {rev.body}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Recently Viewed */}
        <RecentlyViewedStrip
          products={recentlyViewedProducts.filter((p) => p.id !== product.id)}
        />
      </div>

      {/* Size Guide Modal */}
      <AnimatePresence>
        {sizeGuideOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
            style={{ backgroundColor: 'var(--monve-overlay)' }}
            onClick={(e) => {
              if (e.target === e.currentTarget) setSizeGuideOpen(false);
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="w-full max-w-lg squircle-card bg-[var(--monve-surface-elevated)] border border-[var(--monve-border-strong)] p-6 space-y-5"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-serif-display text-2xl font-semibold text-[var(--monve-text)]">
                  {product.category === 'shoes'
                    ? 'Footwear Size Guide'
                    : 'Apparel Size Guide'}
                </h3>
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(false)}
                  aria-label="Close size guide"
                  className="w-8 h-8 squircle-sm border border-[var(--monve-border)] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <div className="overflow-x-auto">
                {product.category === 'shoes' ? (
                  <table className="w-full text-xs tabular-nums text-left">
                    <thead>
                      <tr className="border-b border-[var(--monve-border)] text-[var(--monve-text-subtle)]">
                        <th className="py-2">EU</th>
                        <th className="py-2">US</th>
                        <th className="py-2">UK</th>
                        <th className="py-2">Foot Length (cm)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {FOOTWEAR_SIZE_GUIDE.map((row) => (
                        <tr key={row.eu} className="border-b border-[var(--monve-border)]/60">
                          <td className="py-2.5 font-semibold text-[var(--monve-text)]">{row.eu}</td>
                          <td className="py-2.5">{row.us}</td>
                          <td className="py-2.5">{row.uk}</td>
                          <td className="py-2.5">{row.cm}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <table className="w-full text-xs tabular-nums text-left">
                    <thead>
                      <tr className="border-b border-[var(--monve-border)] text-[var(--monve-text-subtle)]">
                        <th className="py-2">Size</th>
                        <th className="py-2">Chest</th>
                        <th className="py-2">Shoulder</th>
                        <th className="py-2">Length</th>
                        <th className="py-2">Waist</th>
                      </tr>
                    </thead>
                    <tbody>
                      {APPAREL_SIZE_GUIDE.map((row) => (
                        <tr key={row.size} className="border-b border-[var(--monve-border)]/60">
                          <td className="py-2.5 font-semibold text-[var(--monve-text)]">{row.size}</td>
                          <td className="py-2.5">{row.chest}</td>
                          <td className="py-2.5">{row.shoulder}</td>
                          <td className="py-2.5">{row.length}</td>
                          <td className="py-2.5">{row.waist}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
              <p className="text-[11px] text-[var(--monve-text-muted)]">
                Between sizes? Choose the larger size for layering or thicker socks.
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
