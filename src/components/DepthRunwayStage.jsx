import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Eye,
  Plus,
} from 'lucide-react';
import { CATALOG_PRODUCTS } from '../data/catalog.js';
import { formatCurrency } from '../utils/cart.js';
import {
  buildRunwaySlots,
  computeDepthTransform,
  getCircularDepth,
  RUNWAY_DIVISIONS,
  wrapIndex,
} from '../utils/runway.js';
import { ResilientImage } from './ResilientImage.jsx';

const RAIL_CARD_HEIGHT = 272;

const CATEGORY_DISPLAY_LABELS = {
  clothes: 'CLOTHES',
  audio: 'HEADPHONES',
  shoes: 'SHOES',
};

function getPoeticCaption(product) {
  if (!product) return '';
  const firstSegment = product.subtitle?.split('·')[0]?.trim() || product.tag;
  return firstSegment;
}

export function DepthRunwayStage({
  mode = 'showcase',
  activeCategory: controlledCategory,
  onSelectCategory,
  onEnterShop,
  onSelectProduct,
  onQuickAdd,
}) {
  const [internalCategory, setInternalCategory] = useState('all');
  const activeCategory = controlledCategory ?? internalCategory;

  const setCategory = useCallback(
    (categoryId) => {
      if (onSelectCategory) {
        onSelectCategory(categoryId);
      } else {
        setInternalCategory(categoryId);
      }
    },
    [onSelectCategory]
  );

  const filteredProducts = useMemo(() => {
    if (activeCategory === 'all') return CATALOG_PRODUCTS;
    return CATALOG_PRODUCTS.filter((p) => p.category === activeCategory);
  }, [activeCategory]);

  const slots = useMemo(() => buildRunwaySlots(filteredProducts), [filteredProducts]);
  const slotCount = slots.length;
  const productCount = filteredProducts.length;

  const divisionMeta = useMemo(
    () => RUNWAY_DIVISIONS.find((d) => d.id === activeCategory) || RUNWAY_DIVISIONS[0],
    [activeCategory]
  );

  // Continuous 60fps spring-interpolated runway position
  const [displayPos, setDisplayPos] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [hoveredDepth, setHoveredDepth] = useState(false);
  const [justAddedId, setJustAddedId] = useState(null);
  const [pointerTilt, setPointerTilt] = useState({ x: 0, y: 0 });
  const [cursorPos, setCursorPos] = useState({ x: 0, y: 0, visible: false });
  const [isCompactViewport, setIsCompactViewport] = useState(false);

  const stageRef = useRef(null);
  const targetPosRef = useRef(0);
  const currentPosRef = useRef(0);
  const rafRef = useRef(null);
  const dragStateRef = useRef({
    active: false,
    startX: 0,
    startTarget: 0,
    moved: false,
  });

  // Reset position cleanly when switching division tabs
  useEffect(() => {
    targetPosRef.current = 0;
    currentPosRef.current = 0;
    setDisplayPos(0);
    setActiveIndex(0);
  }, [activeCategory]);

  useEffect(() => {
    const updateViewport = () => {
      setIsCompactViewport(window.innerWidth < 768);
    };
    updateViewport();
    window.addEventListener('resize', updateViewport);
    return () => window.removeEventListener('resize', updateViewport);
  }, []);

  // Smooth spring animation loop
  useEffect(() => {
    let mounted = true;
    const tick = () => {
      if (!mounted) return;
      const diff = targetPosRef.current - currentPosRef.current;
      if (Math.abs(diff) > 0.0008) {
        currentPosRef.current += diff * 0.14;
        setDisplayPos(currentPosRef.current);
        if (productCount > 0) {
          const snapped = wrapIndex(Math.round(currentPosRef.current), productCount);
          setActiveIndex((prev) => (prev !== snapped ? snapped : prev));
        }
      } else if (currentPosRef.current !== targetPosRef.current) {
        currentPosRef.current = targetPosRef.current;
        setDisplayPos(currentPosRef.current);
        if (productCount > 0) {
          const snapped = wrapIndex(Math.round(currentPosRef.current), productCount);
          setActiveIndex((prev) => (prev !== snapped ? snapped : prev));
        }
      }
      rafRef.current = window.requestAnimationFrame(tick);
    };

    rafRef.current = window.requestAnimationFrame(tick);
    return () => {
      mounted = false;
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, [productCount]);

  const stepBy = useCallback((delta) => {
    targetPosRef.current = Math.round(targetPosRef.current) + delta;
  }, []);

  const jumpToSlot = useCallback(
    (slotIndex) => {
      if (slotCount <= 0) return;
      const currentWrapped = wrapIndex(targetPosRef.current, slotCount);
      let delta = slotIndex - currentWrapped;
      if (delta < 0) delta += slotCount;
      targetPosRef.current += delta;
    },
    [slotCount]
  );

  const jumpToProductIndex = useCallback(
    (targetProductIdx) => {
      if (productCount <= 0) return;
      const currentRounded = Math.round(targetPosRef.current);
      const currentMod = wrapIndex(currentRounded, productCount);
      let forwardDelta = targetProductIdx - currentMod;
      if (forwardDelta < 0) forwardDelta += productCount;
      const backwardDelta = forwardDelta - productCount;
      const shortestDelta =
        Math.abs(backwardDelta) < Math.abs(forwardDelta) ? backwardDelta : forwardDelta;
      targetPosRef.current = currentRounded + shortestDelta;
    },
    [productCount]
  );

  // Pointer drag scrubbing + subtle 3D parallax
  const handlePointerDown = (event) => {
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    if (event.target.closest('button, a, input')) return;
    dragStateRef.current = {
      active: true,
      startX: event.clientX,
      startTarget: targetPosRef.current,
      moved: false,
    };
    setIsDragging(true);
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };

  const handlePointerMove = (event) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (rect) {
      const localX = event.clientX - rect.left;
      const localY = event.clientY - rect.top;
      const normX = (localX / rect.width - 0.5) * 2;
      const normY = (localY / rect.height - 0.5) * 2;
      setCursorPos({ x: localX, y: localY, visible: event.pointerType === 'mouse' });
      setPointerTilt({
        x: Math.max(-5, Math.min(5, -normY * 4)),
        y: Math.max(-6, Math.min(6, normX * 5)),
      });
    }

    if (!dragStateRef.current.active) return;
    const dx = event.clientX - dragStateRef.current.startX;
    if (Math.abs(dx) > 6) {
      dragStateRef.current.moved = true;
    }
    const sensitivity = isCompactViewport ? 180 : 250;
    targetPosRef.current = dragStateRef.current.startTarget - dx / sensitivity;
  };

  const handlePointerUp = () => {
    if (!dragStateRef.current.active) return;
    dragStateRef.current.active = false;
    setIsDragging(false);
    targetPosRef.current = Math.round(targetPosRef.current);
  };

  const handlePointerLeave = () => {
    setCursorPos((prev) => ({ ...prev, visible: false }));
    setPointerTilt({ x: 0, y: 0 });
    setHoveredDepth(false);
    if (dragStateRef.current.active) {
      dragStateRef.current.active = false;
      setIsDragging(false);
      targetPosRef.current = Math.round(targetPosRef.current);
    }
  };

  // Attach non-passive wheel listener so horizontal/Shift+wheel scrubbing can preventDefault cleanly
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return undefined;
    const onNativeWheel = (event) => {
      const horizontalIntent =
        Math.abs(event.deltaX) > Math.abs(event.deltaY) || event.shiftKey;
      if (!horizontalIntent) return;
      const delta = event.shiftKey ? event.deltaY : event.deltaX;
      if (Math.abs(delta) < 2) return;
      event.preventDefault();
      targetPosRef.current += delta / 260;
    };
    el.addEventListener('wheel', onNativeWheel, { passive: false });
    return () => el.removeEventListener('wheel', onNativeWheel);
  }, []);

  const handleKeyDown = (event) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      stepBy(1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      stepBy(-1);
    }
  };

  const handleQuickAddItem = (event, product) => {
    event.stopPropagation();
    if (!onQuickAdd) return;
    const defaultSize = product.sizes ? product.sizes[1] ?? product.sizes[0] : '';
    onQuickAdd(product, 1, defaultSize);
    setJustAddedId(product.id);
    window.setTimeout(() => {
      setJustAddedId((curr) => (curr === product.id ? null : curr));
    }, 1300);
  };

  const activeProduct = filteredProducts[activeIndex] || filteredProducts[0];
  const poeticCaption = getPoeticCaption(activeProduct);
  const railEntries = useMemo(() => {
    if (productCount === 0) return [];
    return [...filteredProducts, ...filteredProducts, ...filteredProducts];
  }, [filteredProducts, productCount]);

  // Keep synchronized rail anchored cleanly to displayPos middle loop
  const wrappedRailFloat =
    productCount > 0 ? wrapIndex(displayPos, productCount) : 0;
  const railTranslateY =
    productCount > 0
      ? (productCount + wrappedRailFloat) * RAIL_CARD_HEIGHT
      : 0;

  return (
    <div
      data-testid="depth-runway-stage"
      aria-roledescription="interactive 3D runway showcase"
      aria-label="MONVE 3D Depth Runway"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className="w-full squircle-card overflow-hidden border border-[var(--monve-border)] bg-[var(--monve-surface)] shadow-[var(--monve-stage-shadow)] flex flex-col lg:flex-row focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--monve-accent)]"
    >
      {/* LEFT SYNCHRONIZED EXHIBITION / PRODUCT RAIL */}
      <aside
        aria-label="Synchronized MONVE object rail"
        className="w-full lg:w-[292px] xl:w-[320px] shrink-0 border-b lg:border-b-0 lg:border-r border-[var(--monve-border)] bg-[var(--monve-surface)] flex flex-col order-2 lg:order-1"
      >
        <div className="px-5 py-3.5 border-b border-[var(--monve-border)] flex items-center justify-between">
          <span className="text-[10px] font-mono-tabular uppercase tracking-[0.18em] text-[var(--monve-text-muted)]">
            Synchronized Rail
          </span>
          <span className="text-[10px] font-mono-tabular uppercase tracking-[0.16em] text-[var(--monve-accent)]">
            {String(activeIndex + 1).padStart(2, '0')} /{' '}
            {String(productCount).padStart(2, '0')}
          </span>
        </div>

        {/* Desktop Continuous Vertical Track */}
        <div
          className="hidden lg:block relative overflow-hidden"
          style={{ height: `${RAIL_CARD_HEIGHT * 2}px` }}
        >
          <div
            style={{
              transform: `translate3d(0, -${railTranslateY}px, 0)`,
              willChange: 'transform',
            }}
          >
            {railEntries.map((item, railIdx) => {
              const itemIndexInCategory = railIdx % productCount;
              const isFocused = itemIndexInCategory === activeIndex;
              const isAdded = justAddedId === item.id;

              return (
                <div
                  key={`${item.id}-rail-${railIdx}`}
                  style={{ height: `${RAIL_CARD_HEIGHT}px` }}
                  onClick={() => jumpToProductIndex(itemIndexInCategory)}
                  className={`group px-5 py-4 border-b border-[var(--monve-border)] flex flex-col justify-between cursor-pointer transition-colors duration-200 ${
                    isFocused
                      ? 'bg-[var(--monve-surface-elevated)]'
                      : 'hover:bg-[var(--monve-surface-elevated)]/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-mono-tabular uppercase tracking-[0.16em] text-[var(--monve-accent)]">
                      {String(itemIndexInCategory + 1).padStart(2, '0')} ·{' '}
                      {CATEGORY_DISPLAY_LABELS[item.category] || item.category}
                    </span>

                    {mode === 'shop' ? (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectProduct?.(item);
                        }}
                        aria-label={`Inspect sizing for ${item.name}`}
                        className="text-[10px] font-mono-tabular uppercase tracking-[0.12em] text-[var(--monve-text-muted)] hover:text-[var(--monve-text)] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Eye className="w-3 h-3" aria-hidden="true" />
                        <span>Inspect</span>
                      </button>
                    ) : (
                      <span
                        className={`w-1.5 h-1.5 rounded-full transition-colors ${
                          isFocused
                            ? 'bg-[var(--monve-accent)]'
                            : 'bg-[var(--monve-border-strong)]'
                        }`}
                      />
                    )}
                  </div>

                  <div className="h-[144px] w-full squircle-media bg-[var(--monve-media-bg)] overflow-hidden p-2 flex items-center justify-center">
                    <ResilientImage
                      src={item.image}
                      alt={item.imageAlt}
                      className="w-full h-full object-cover squircle-sm monve-cutout-blend transition-transform duration-500 ease-out group-hover:scale-[1.045]"
                    />
                  </div>

                  <div className="flex items-end justify-between gap-3 pt-1">
                    <div className="min-w-0">
                      <div className="text-[11px] font-display font-semibold uppercase tracking-[0.08em] text-[var(--monve-text)] truncate">
                        {item.name}
                      </div>
                      <div className="text-[11px] text-[var(--monve-text-muted)] truncate mt-0.5">
                        {mode === 'shop'
                          ? formatCurrency(item.price)
                          : item.tag}
                      </div>
                    </div>

                    {mode === 'shop' ? (
                      <button
                        type="button"
                        onClick={(e) => handleQuickAddItem(e, item)}
                        aria-label={`Quick add ${item.name} to bag`}
                        className={`w-8 h-8 shrink-0 squircle-sm border flex items-center justify-center transition-all duration-300 cursor-pointer ${
                          isAdded
                            ? 'bg-[var(--monve-text)] text-[var(--monve-bg)] border-transparent'
                            : 'bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)] border-transparent hover:rotate-90'
                        }`}
                      >
                        {isAdded ? (
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                      </button>
                    ) : (
                      <span className="text-[10px] font-mono-tabular uppercase tracking-[0.14em] text-[var(--monve-text-subtle)] group-hover:text-[var(--monve-text)] transition-colors shrink-0">
                        Focus
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Mobile Compact Active Card Summary */}
        {activeProduct && (
          <div className="lg:hidden px-5 py-4 flex items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="text-[10px] font-mono-tabular uppercase tracking-[0.15em] text-[var(--monve-accent)]">
                {CATEGORY_DISPLAY_LABELS[activeProduct.category] ||
                  activeProduct.category}
              </p>
              <p className="text-sm font-display font-semibold text-[var(--monve-text)] truncate">
                {activeProduct.name}
              </p>
              <p className="text-xs text-[var(--monve-text-muted)] truncate">
                {mode === 'shop'
                  ? formatCurrency(activeProduct.price)
                  : activeProduct.subtitle}
              </p>
            </div>
            {mode === 'shop' && (
              <button
                type="button"
                onClick={(e) => handleQuickAddItem(e, activeProduct)}
                className="px-4 py-2 squircle-btn bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)] text-xs font-semibold shrink-0 cursor-pointer"
              >
                + Bag
              </button>
            )}
          </div>
        )}
      </aside>

      {/* RIGHT INFINITE 3D DEPTH RUNWAY STAGE */}
      <div
        ref={stageRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={handlePointerLeave}
        className={`relative flex-1 min-h-[500px] lg:min-h-[590px] monve-stage-backdrop overflow-hidden select-none order-1 lg:order-2 flex flex-col justify-between p-5 sm:p-7 ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      >
        {/* Top Row: Category Tabs (Left) + Editorial Header (Right) */}
        <div className="relative z-30 flex flex-col sm:flex-row sm:items-start justify-between gap-4 pointer-events-auto">
          {/* Division Pills */}
          <div
            role="tablist"
            aria-label="Runway division filter"
            className="inline-flex flex-wrap items-center gap-1 p-1 squircle-btn bg-[var(--monve-surface)]/85 backdrop-blur-md border border-[var(--monve-border)] self-start"
          >
            {RUNWAY_DIVISIONS.map((div) => {
              const count =
                div.id === 'all'
                  ? CATALOG_PRODUCTS.length
                  : CATALOG_PRODUCTS.filter((p) => p.category === div.id).length;
              const isActive = activeCategory === div.id;
              return (
                <button
                  key={div.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  data-testid={`runway-tab-${div.id}`}
                  onClick={() => setCategory(div.id)}
                  className={`px-3 py-1.5 text-[11px] font-medium squircle-sm transition-colors whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)]'
                      : 'text-[var(--monve-text-muted)] hover:text-[var(--monve-text)]'
                  }`}
                >
                  {div.label} ({count})
                </button>
              );
            })}
          </div>

          {/* Right-Aligned Season / Study Telemetry */}
          <div className="text-left sm:text-right max-w-[260px] space-y-1.5 self-start sm:self-end pointer-events-none">
            <p className="text-[10px] font-mono-tabular uppercase tracking-[0.2em] text-[var(--monve-accent)]">
              {divisionMeta.eyebrow}
            </p>
            <h2 className="font-display text-sm sm:text-base font-light uppercase tracking-[0.2em] text-[var(--monve-text)]">
              {divisionMeta.title}
            </h2>
            <p className="hidden md:block text-[11px] leading-[1.6] text-[var(--monve-text-muted)]">
              {divisionMeta.note}
            </p>
          </div>
        </div>

        {/* Center 3D Depth Corridor */}
        <div
          className="relative flex-1 my-3 flex items-center"
          style={{
            perspective: '1400px',
            perspectiveOrigin: '36% 50%',
          }}
        >
          <div className="relative w-full h-[320px] sm:h-[360px] lg:h-[395px] flex items-center">
            {slots.map(({ slotKey, product, slotIndex }) => {
              const depth = getCircularDepth(slotIndex, displayPos, slotCount);
              const tx = computeDepthTransform(depth, isCompactViewport);
              if (!tx.visible) return null;

              const isFocal = Math.abs(depth) < 0.28;
              const isBackground = depth >= 0.28;

              const tiltRotateX = isFocal ? pointerTilt.x : 0;
              const tiltRotateY = isFocal ? pointerTilt.y + tx.rotateY : tx.rotateY;

              return (
                <article
                  key={slotKey}
                  data-testid={
                    isFocal ? `runway-focal-${product.id}` : undefined
                  }
                  onPointerEnter={() => {
                    if (isBackground) setHoveredDepth(true);
                  }}
                  onPointerLeave={() => setHoveredDepth(false)}
                  onClick={() => {
                    if (dragStateRef.current.moved) return;
                    if (isBackground) {
                      jumpToSlot(slotIndex);
                    } else if (onSelectProduct) {
                      onSelectProduct(product);
                    } else {
                      stepBy(1);
                    }
                  }}
                  style={{
                    zIndex: tx.zIndex,
                    opacity: tx.opacity,
                    filter: tx.blurPx > 0.05 ? `blur(${tx.blurPx.toFixed(2)}px)` : 'none',
                    transform: `translate3d(${tx.xPx.toFixed(1)}px, ${tx.yPx.toFixed(
                      1
                    )}px, 0) scale(${tx.scale.toFixed(4)}) rotateX(${tiltRotateX.toFixed(
                      2
                    )}deg) rotateY(${tiltRotateY.toFixed(2)}deg)`,
                    transformOrigin: 'left center',
                    willChange: 'transform, filter, opacity',
                    boxShadow: isFocal
                      ? 'var(--monve-stage-shadow)'
                      : 'var(--monve-stage-shadow-depth)',
                  }}
                  className={`absolute left-2 sm:left-6 lg:left-8 w-[225px] sm:w-[260px] lg:w-[285px] aspect-[3/4] squircle-card bg-[var(--monve-stage-card-bg)] border border-[var(--monve-border)] p-3 flex flex-col justify-between transition-shadow duration-300 ${
                    isBackground
                      ? 'cursor-pointer hover:border-[var(--monve-border-strong)]'
                      : onSelectProduct
                      ? 'cursor-pointer'
                      : 'cursor-grab'
                  }`}
                >
                  {/* Card Top Micro Telemetry */}
                  <div className="flex items-center justify-between px-1 pb-2">
                    <span className="text-[10px] font-mono-tabular uppercase tracking-[0.16em] text-[var(--monve-accent)]">
                      {CATEGORY_DISPLAY_LABELS[product.category] ||
                        product.category}
                    </span>
                    <span className="text-[10px] font-mono-tabular uppercase tracking-[0.14em] text-[var(--monve-text-subtle)]">
                      0{(slotIndex % productCount) + 1}
                    </span>
                  </div>

                  {/* Framed Squircle Product Media */}
                  <div className="relative flex-1 w-full squircle-media bg-[var(--monve-media-bg)] overflow-hidden">
                    <ResilientImage
                      src={product.image}
                      alt={product.imageAlt}
                      className="w-full h-full object-cover monve-cutout-blend"
                    />
                  </div>

                  {/* Card Footer Label (strictly display-only in showcase mode) */}
                  <div className="pt-2.5 px-1 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="text-xs sm:text-[13px] font-display font-semibold text-[var(--monve-text)] truncate">
                        {product.name}
                      </h3>
                      <p className="text-[10px] text-[var(--monve-text-muted)] truncate">
                        {product.tag}
                      </p>
                    </div>
                    {mode === 'shop' && (
                      <span className="text-xs font-mono-tabular font-medium text-[var(--monve-text)] shrink-0">
                        {formatCurrency(product.price)}
                      </span>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* Bottom Row: Step Arrows (Left) + Kinetic Caption, Odometer & Dashes (Right) */}
        <div className="relative z-30 flex flex-col sm:flex-row sm:items-end justify-between gap-5 pt-2">
          {/* Left Navigation Controls */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              data-testid="runway-prev-btn"
              onClick={() => stepBy(-1)}
              aria-label="Previous object in 3D runway"
              className="w-10 h-10 squircle-sm bg-[var(--monve-surface)]/90 border border-[var(--monve-border)] text-[var(--monve-text)] flex items-center justify-center hover:border-[var(--monve-accent)] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              data-testid="runway-next-btn"
              onClick={() => stepBy(1)}
              aria-label="Next object in 3D runway"
              className="w-10 h-10 squircle-sm bg-[var(--monve-surface)]/90 border border-[var(--monve-border)] text-[var(--monve-text)] flex items-center justify-center hover:border-[var(--monve-accent)] transition-colors cursor-pointer"
            >
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <span className="hidden md:inline text-[10px] font-mono-tabular uppercase tracking-[0.14em] text-[var(--monve-text-subtle)] pl-1">
              Drag stage or click receding object
            </span>
          </div>

          {/* Right Look Counter, Animated Italic Serif Subtitle & Progress Dashes */}
          {activeProduct && (
            <div className="flex flex-col items-start sm:items-end gap-2">
              {/* Per-character blur-reveal italic serif descriptor */}
              <p
                key={`${activeProduct.id}-${activeIndex}`}
                className="font-serif-display italic text-xl sm:text-2xl text-[var(--monve-text)] leading-tight"
                aria-live="polite"
              >
                {Array.from(poeticCaption).map((char, idx) => (
                  <span
                    key={`${activeProduct.id}-c-${idx}`}
                    style={{ animationDelay: `${Math.min(idx * 16, 260)}ms` }}
                    className="monve-char-reveal"
                  >
                    {char === ' ' ? '\u00A0' : char}
                  </span>
                ))}
              </p>

              {/* Vertical Odometer Digit Reel Counter */}
              <div
                data-testid="runway-look-counter"
                className="font-display text-2xl sm:text-3xl font-light uppercase tracking-[0.18em] text-[var(--monve-text)] flex items-baseline"
              >
                <span>LOOK&nbsp;</span>
                <span className="monve-odometer-window font-mono-tabular">
                  <span
                    className="monve-odometer-reel"
                    style={{
                      transform: `translate3d(0, -${activeIndex * 1.12}em, 0)`,
                    }}
                  >
                    {filteredProducts.map((p, idx) => (
                      <span key={p.id} className="monve-odometer-digit">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                    ))}
                  </span>
                </span>
              </div>

              {/* Action Link + Progress Dashes */}
              <div className="flex flex-wrap items-center gap-4 pt-1">
                {mode === 'shop' ? (
                  <>
                    <button
                      type="button"
                      onClick={() => onSelectProduct?.(activeProduct)}
                      className="text-[11px] font-mono-tabular uppercase tracking-[0.16em] text-[var(--monve-text)] border-b border-[var(--monve-border-strong)] pb-0.5 hover:border-[var(--monve-accent)] hover:text-[var(--monve-accent)] transition-colors cursor-pointer"
                    >
                      Explore Sizing &amp; Specs
                    </button>
                    <button
                      type="button"
                      onClick={(e) => handleQuickAddItem(e, activeProduct)}
                      className="px-3.5 py-1.5 squircle-sm bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)] text-[11px] font-semibold hover:bg-[var(--monve-btn-hover)] transition-colors cursor-pointer"
                    >
                      + Add to Bag
                    </button>
                  </>
                ) : (
                  <div className="flex flex-wrap items-center gap-4">
                    {onSelectProduct && (
                      <button
                        type="button"
                        onClick={() => onSelectProduct(activeProduct)}
                        className="text-[11px] font-mono-tabular uppercase tracking-[0.16em] text-[var(--monve-text-muted)] border-b border-[var(--monve-border)] pb-0.5 hover:border-[var(--monve-accent)] hover:text-[var(--monve-text)] transition-colors cursor-pointer"
                      >
                        Inspect Image View
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onEnterShop?.(activeCategory)}
                      className="inline-flex items-center gap-1.5 text-[11px] font-mono-tabular uppercase tracking-[0.16em] text-[var(--monve-text)] border-b border-[var(--monve-border-strong)] pb-0.5 hover:border-[var(--monve-accent)] hover:text-[var(--monve-accent)] transition-colors cursor-pointer"
                    >
                      <span>Explore in Main Shop</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                )}

                <div
                  role="tablist"
                  aria-label="Object selector dashes"
                  className="flex items-center gap-1.5"
                >
                  {filteredProducts.map((p, idx) => {
                    const isCurrent = idx === activeIndex;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        role="tab"
                        aria-selected={isCurrent}
                        aria-label={`Focus ${p.name}`}
                        onClick={() => jumpToProductIndex(idx)}
                        className={`h-[2px] transition-all duration-300 cursor-pointer ${
                          isCurrent
                            ? 'w-6 bg-[var(--monve-text)]'
                            : 'w-3 bg-[var(--monve-text-subtle)]/55 hover:bg-[var(--monve-text-muted)]'
                        }`}
                      />
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Morphing Floating Stage Cursor Reticle (Desktop Mouse Only, Pointer-Transparent) */}
        {cursorPos.visible && (
          <div
            aria-hidden="true"
            style={{
              transform: `translate3d(${cursorPos.x}px, ${cursorPos.y}px, 0) translate(-50%, -50%)`,
            }}
            className={`hidden lg:flex pointer-events-none fixed lg:absolute top-0 left-0 z-40 items-center justify-center border border-[var(--monve-text)]/45 text-[var(--monve-text)] transition-[width,height,border-radius,opacity] duration-200 ${
              isDragging
                ? 'w-14 h-7 rounded-full opacity-90'
                : hoveredDepth
                ? 'w-7 h-7 rounded-full opacity-90 border-[var(--monve-accent)]'
                : 'w-9 h-9 rounded-full opacity-55'
            }`}
          >
            {!hoveredDepth && (
              <span className="text-[9px] font-mono-tabular tracking-widest leading-none">
                {isDragging ? '‹ ›' : '‹›'}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
