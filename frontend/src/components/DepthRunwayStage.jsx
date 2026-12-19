import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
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
  clothes: 'Apparel',
  audio: 'Audio',
  shoes: 'Footwear',
};

function getPoeticCaption(product) {
  if (!product) return '';
  const firstSegment = product.subtitle?.split(',')[0]?.trim() || product.tag;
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

  // State only changes on discrete interactions (never per animation frame)
  const [activeIndex, setActiveIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [hoveredDepth, setHoveredDepth] = useState(false);
  const [justAddedId, setJustAddedId] = useState(null);

  const stageRef = useRef(null);
  const railTrackRef = useRef(null);
  const cardRefs = useRef(new Map());
  const reticleRef = useRef(null);

  const targetPosRef = useRef(0);
  const currentPosRef = useRef(0);
  const tiltTargetRef = useRef({ x: 0, y: 0 });
  const tiltCurrentRef = useRef({ x: 0, y: 0 });
  const compactRef = useRef(false);
  const rafRef = useRef(null);
  const dragStateRef = useRef({
    active: false,
    startX: 0,
    startTarget: 0,
    moved: false,
  });

  // Apply transforms directly to DOM nodes — zero React re-renders per frame
  const applyFrame = useCallback(() => {
    const pos = currentPosRef.current;
    const tilt = tiltCurrentRef.current;
    const compact = compactRef.current;

    if (railTrackRef.current && productCount > 0) {
      const wrappedRailFloat = wrapIndex(pos, productCount);
      const railTranslateY = (productCount + wrappedRailFloat) * RAIL_CARD_HEIGHT;
      railTrackRef.current.style.transform = `translate3d(0, -${railTranslateY.toFixed(1)}px, 0)`;
    }

    for (let i = 0; i < slots.length; i += 1) {
      const { slotKey, slotIndex } = slots[i];
      const el = cardRefs.current.get(slotKey);
      if (!el) continue;

      const depth = getCircularDepth(slotIndex, pos, slotCount);
      const tx = computeDepthTransform(depth, compact);

      if (!tx.visible) {
        if (el.style.visibility !== 'hidden') {
          el.style.visibility = 'hidden';
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
        }
        continue;
      }

      const isFocal = Math.abs(depth) < 0.28;
      const tiltRotateX = isFocal ? tilt.x : 0;
      const tiltRotateY = isFocal ? tilt.y + tx.rotateY : tx.rotateY;

      el.style.visibility = 'visible';
      el.style.pointerEvents = 'auto';
      el.style.zIndex = String(tx.zIndex);
      el.style.opacity = tx.opacity.toFixed(3);
      el.style.transform = `translate3d(${tx.xPx.toFixed(1)}px, ${tx.yPx.toFixed(
        1
      )}px, 0) scale(${tx.scale.toFixed(4)}) rotateX(${tiltRotateX.toFixed(
        2
      )}deg) rotateY(${tiltRotateY.toFixed(2)}deg)`;

      // Quantize blur into coarse cached steps on desktop; skip blur on compact viewports
      const quantizedBlur = compact
        ? 0
        : tx.blurPx >= 1
        ? Math.min(6, Math.round(tx.blurPx / 2) * 2)
        : 0;
      const blurVal = quantizedBlur > 0 ? `blur(${quantizedBlur}px)` : 'none';
      if (el.dataset.blur !== blurVal) {
        el.dataset.blur = blurVal;
        el.style.filter = blurVal;
      }

      const nextShadow = isFocal
        ? 'var(--monve-stage-shadow)'
        : 'var(--monve-stage-shadow-depth)';
      if (el.dataset.focal !== (isFocal ? '1' : '0')) {
        el.dataset.focal = isFocal ? '1' : '0';
        el.style.boxShadow = nextShadow;
      }
    }
  }, [slots, slotCount, productCount]);

  // On-demand RAF spring loop — stops completely when settled (0% idle CPU)
  const scheduleTick = useCallback(() => {
    if (rafRef.current !== null) return;
    const tick = () => {
      const posDiff = targetPosRef.current - currentPosRef.current;
      const tiltDiffX = tiltTargetRef.current.x - tiltCurrentRef.current.x;
      const tiltDiffY = tiltTargetRef.current.y - tiltCurrentRef.current.y;

      const posMoving = Math.abs(posDiff) > 0.0008;
      const tiltMoving = Math.abs(tiltDiffX) > 0.02 || Math.abs(tiltDiffY) > 0.02;

      if (posMoving) {
        currentPosRef.current += posDiff * 0.16;
      } else if (currentPosRef.current !== targetPosRef.current) {
        currentPosRef.current = targetPosRef.current;
      }

      if (tiltMoving) {
        tiltCurrentRef.current.x += tiltDiffX * 0.18;
        tiltCurrentRef.current.y += tiltDiffY * 0.18;
      } else {
        tiltCurrentRef.current.x = tiltTargetRef.current.x;
        tiltCurrentRef.current.y = tiltTargetRef.current.y;
      }

      applyFrame();

      if (productCount > 0) {
        const snapped = wrapIndex(Math.round(currentPosRef.current), productCount);
        setActiveIndex((prev) => (prev !== snapped ? snapped : prev));
      }

      if (posMoving || tiltMoving) {
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
      }
    };
    rafRef.current = window.requestAnimationFrame(tick);
  }, [applyFrame, productCount]);

  // Reset position cleanly when switching division tabs
  useEffect(() => {
    targetPosRef.current = 0;
    currentPosRef.current = 0;
    tiltTargetRef.current = { x: 0, y: 0 };
    tiltCurrentRef.current = { x: 0, y: 0 };
    setActiveIndex(0);
    applyFrame();
  }, [activeCategory, applyFrame]);

  useEffect(() => {
    const updateViewport = () => {
      compactRef.current = window.innerWidth < 768;
      applyFrame();
    };
    updateViewport();
    window.addEventListener('resize', updateViewport);
    return () => window.removeEventListener('resize', updateViewport);
  }, [applyFrame]);

  useEffect(() => {
    applyFrame();
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [applyFrame]);

  const stepBy = useCallback(
    (delta) => {
      targetPosRef.current = Math.round(targetPosRef.current) + delta;
      scheduleTick();
    },
    [scheduleTick]
  );

  const jumpToSlot = useCallback(
    (slotIndex) => {
      if (slotCount <= 0) return;
      const currentWrapped = wrapIndex(targetPosRef.current, slotCount);
      let delta = slotIndex - currentWrapped;
      if (delta < 0) delta += slotCount;
      targetPosRef.current += delta;
      scheduleTick();
    },
    [slotCount, scheduleTick]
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
      scheduleTick();
    },
    [productCount, scheduleTick]
  );

  // Pointer drag scrubbing + subtle 3D parallax (direct DOM updates, zero render churn)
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

      if (reticleRef.current && event.pointerType === 'mouse') {
        reticleRef.current.style.transform = `translate3d(${localX.toFixed(1)}px, ${localY.toFixed(1)}px, 0) translate(-50%, -50%)`;
        reticleRef.current.style.opacity = '';
      }

      if (!compactRef.current) {
        tiltTargetRef.current = {
          x: Math.max(-4.5, Math.min(4.5, -normY * 3.5)),
          y: Math.max(-5.5, Math.min(5.5, normX * 4.5)),
        };
        scheduleTick();
      }
    }

    if (!dragStateRef.current.active) return;
    const dx = event.clientX - dragStateRef.current.startX;
    if (Math.abs(dx) > 6) {
      dragStateRef.current.moved = true;
    }
    const sensitivity = compactRef.current ? 180 : 250;
    targetPosRef.current = dragStateRef.current.startTarget - dx / sensitivity;
    scheduleTick();
  };

  const handlePointerUp = () => {
    if (!dragStateRef.current.active) return;
    dragStateRef.current.active = false;
    setIsDragging(false);
    targetPosRef.current = Math.round(targetPosRef.current);
    scheduleTick();
  };

  const handlePointerLeave = () => {
    if (reticleRef.current) {
      reticleRef.current.style.opacity = '0';
    }
    tiltTargetRef.current = { x: 0, y: 0 };
    scheduleTick();
    setHoveredDepth(false);
    if (dragStateRef.current.active) {
      dragStateRef.current.active = false;
      setIsDragging(false);
      targetPosRef.current = Math.round(targetPosRef.current);
      scheduleTick();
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
      scheduleTick();
    };
    el.addEventListener('wheel', onNativeWheel, { passive: false });
    return () => el.removeEventListener('wheel', onNativeWheel);
  }, [scheduleTick]);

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

  // Initial rail position (updated directly via railTrackRef in applyFrame)
  const initialRailTranslateY = productCount * RAIL_CARD_HEIGHT;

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
          <span className="text-xs text-[var(--monve-text-muted)]">
            Synchronized rail
          </span>
          <span className="text-xs tabular-nums text-[var(--monve-accent)]">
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
            ref={railTrackRef}
            style={{
              transform: `translate3d(0, -${initialRailTranslateY}px, 0)`,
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
                    <span className="text-xs text-[var(--monve-accent)]">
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
                        className="text-xs text-[var(--monve-text-muted)] hover:text-[var(--monve-text)] inline-flex items-center gap-1 cursor-pointer"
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
                      className="w-full h-full object-cover squircle-sm monve-cutout-blend transition-transform duration-300 ease-out group-hover:scale-[1.02]"
                    />
                  </div>

                  <div className="flex items-end justify-between gap-3 pt-1">
                    <div className="min-w-0">
                      <div className="text-xs font-display font-semibold text-[var(--monve-text)] truncate">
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
                        className={`w-8 h-8 shrink-0 squircle-sm border flex items-center justify-center transition-transform duration-200 cursor-pointer ${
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
                      <span className="text-xs text-[var(--monve-text-subtle)] group-hover:text-[var(--monve-text)] transition-colors shrink-0">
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
              <p className="text-xs text-[var(--monve-accent)]">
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
            className="inline-flex flex-wrap items-center gap-1 p-1 squircle-btn bg-[var(--monve-surface)]/92 border border-[var(--monve-border)] self-start"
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

          {/* Right-Aligned Division Heading */}
          <div className="text-left sm:text-right max-w-[240px] space-y-1 self-start sm:self-end pointer-events-none">
            <h2 className="font-display text-sm sm:text-base font-medium text-[var(--monve-text)]">
              {divisionMeta.title}
            </h2>
            <p className="hidden md:block text-xs leading-[1.55] text-[var(--monve-text-muted)]">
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
              const depthAtSnap = getCircularDepth(slotIndex, activeIndex, slotCount);
              const isFocalSnap =
                product.id === activeProduct?.id && Math.abs(depthAtSnap) < 0.5;
              const isBackgroundSnap = depthAtSnap >= 0.28;

              return (
                <article
                  key={slotKey}
                  ref={(node) => {
                    if (node) {
                      cardRefs.current.set(slotKey, node);
                    } else {
                      cardRefs.current.delete(slotKey);
                    }
                  }}
                  data-testid={
                    isFocalSnap ? `runway-focal-${product.id}` : undefined
                  }
                  onPointerEnter={() => {
                    const liveDepth = getCircularDepth(
                      slotIndex,
                      currentPosRef.current,
                      slotCount
                    );
                    if (liveDepth >= 0.28) setHoveredDepth(true);
                  }}
                  onPointerLeave={() => setHoveredDepth(false)}
                  onClick={() => {
                    if (dragStateRef.current.moved) return;
                    const liveDepth = getCircularDepth(
                      slotIndex,
                      currentPosRef.current,
                      slotCount
                    );
                    if (liveDepth >= 0.28) {
                      jumpToSlot(slotIndex);
                    } else if (onSelectProduct) {
                      onSelectProduct(product);
                    } else {
                      stepBy(1);
                    }
                  }}
                  style={{
                    visibility: 'hidden',
                    opacity: 0,
                    transformOrigin: 'left center',
                    willChange: 'transform, opacity',
                    boxShadow: 'var(--monve-stage-shadow-depth)',
                  }}
                  className={`absolute left-2 sm:left-6 lg:left-8 w-[225px] sm:w-[260px] lg:w-[285px] aspect-[3/4] squircle-card bg-[var(--monve-stage-card-bg)] border border-[var(--monve-border)] p-3 flex flex-col justify-between transition-colors duration-200 ${
                    isBackgroundSnap
                      ? 'cursor-pointer hover:border-[var(--monve-border-strong)]'
                      : onSelectProduct
                      ? 'cursor-pointer'
                      : 'cursor-grab'
                  }`}
                >
                  {/* Card Top Micro Telemetry */}
                  <div className="flex items-center justify-between px-1 pb-2">
                    <span className="text-xs text-[var(--monve-accent)]">
                      {CATEGORY_DISPLAY_LABELS[product.category] ||
                        product.category}
                    </span>
                    <span className="text-xs tabular-nums text-[var(--monve-text-subtle)]">
                      {String((slotIndex % productCount) + 1).padStart(2, '0')}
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
                      <span className="text-xs tabular-nums font-medium text-[var(--monve-text)] shrink-0">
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
            <span className="hidden md:inline text-xs text-[var(--monve-text-subtle)] pl-1">
              Drag stage or click a receding object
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
                className="font-display text-2xl sm:text-3xl font-light tracking-[0.06em] text-[var(--monve-text)] flex items-baseline"
              >
                <span>Look&nbsp;</span>
                <span className="monve-odometer-window tabular-nums">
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
                      className="text-xs text-[var(--monve-text)] border-b border-[var(--monve-border-strong)] pb-0.5 hover:border-[var(--monve-accent)] hover:text-[var(--monve-accent)] transition-colors cursor-pointer"
                    >
                      Explore sizing and specs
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
                        className="text-xs text-[var(--monve-text-muted)] border-b border-[var(--monve-border)] pb-0.5 hover:border-[var(--monve-accent)] hover:text-[var(--monve-text)] transition-colors cursor-pointer"
                      >
                        Inspect image view
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onEnterShop?.(activeCategory)}
                      className="inline-flex items-center text-xs text-[var(--monve-text)] border-b border-[var(--monve-border-strong)] pb-0.5 hover:border-[var(--monve-accent)] hover:text-[var(--monve-accent)] transition-colors cursor-pointer"
                    >
                      Shop now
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
                        className={`h-[2px] transition-[width,background-color] duration-250 cursor-pointer ${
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

        {/* Morphing Floating Stage Cursor Reticle (Desktop Mouse Only, Direct DOM) */}
        <div
          ref={reticleRef}
          aria-hidden="true"
          style={{ opacity: 0, willChange: 'transform, opacity' }}
          className={`hidden lg:flex pointer-events-none absolute top-0 left-0 z-40 items-center justify-center border border-[var(--monve-text)]/45 text-[var(--monve-text)] transition-[width,height,border-radius,opacity] duration-150 ${
            isDragging
              ? 'w-14 h-7 rounded-full'
              : hoveredDepth
              ? 'w-7 h-7 rounded-full border-[var(--monve-accent)]'
              : 'w-9 h-9 rounded-full'
          }`}
        >
          {!hoveredDepth && (
            <span className="text-[9px] tabular-nums leading-none">
              {isDragging ? '‹ ›' : '‹›'}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
