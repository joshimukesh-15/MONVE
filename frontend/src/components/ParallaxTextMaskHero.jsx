import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { ChevronDown } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const HERO_WORD = 'MONVE';
const GLYPH_TARGET_INDEX = 2; // 'N' in 'MONVE'

function readViewportSize() {
  if (typeof window === 'undefined') {
    return { width: 1440, height: 900 };
  }
  return {
    width: window.innerWidth,
    height: window.innerHeight,
  };
}

function getHeroMetrics(width, height) {
  const safeW = Math.max(320, width);
  const safeH = Math.max(480, height);
  // Keep full 5-letter word crisp and well-margined across phones and 4K desktops
  const fontSize = Math.min(safeW * 0.195, safeH * 0.34, 340);
  const letterSpacing = fontSize * 0.045;
  const centerX = safeW * 0.5;
  // Slightly below geometric middle to sit across the bright misty gallery band
  const centerY = safeH * 0.52;
  return { vw: safeW, vh: safeH, fontSize, letterSpacing, centerX, centerY };
}

function computeGlyphPivot(measureEl, vw, vh, centerX, centerY) {
  let pivotX = centerX;
  let pivotY = centerY;
  let startScale = 60;

  if (measureEl && typeof measureEl.getExtentOfChar === 'function') {
    try {
      const ext = measureEl.getExtentOfChar(GLYPH_TARGET_INDEX);
      if (ext && ext.width > 0 && ext.height > 0) {
        // Sanity-check bounds against SVG user space to protect against stale pre-font metrics
        const extCx = ext.x + ext.width * 0.5;
        const extCy = ext.y + ext.height * 0.5;
        const inExpectedCenter =
          extCx > vw * 0.2 && extCx < vw * 0.8 && extCy > vh * 0.2 && extCy < vh * 0.8;

        if (inExpectedCenter) {
          // Measured exact center of 'N' left vertical stem
          pivotX = ext.x + ext.width * 0.164;
          pivotY = extCy;
          // Match the reference's 60x zoom-out feel; overlay opacity fade below eliminates
          // Chromium/Skia's ~45x SVG <text> mask raster clamp on wide desktop viewports.
          startScale = 60;
        }
      }
    } catch {
      // Fallback safely to centered 60x scale if glyph metrics throw
    }
  }

  return { pivotX, pivotY, startScale };
}

function applyMaskMatrix(groupEl, scale, pivotX, pivotY) {
  if (!groupEl) return;
  // Exact affine transform around (pivotX, pivotY):
  // - At scale === 1: tx = 0, ty = 0 (wordmark sits dead-center at (centerX, centerY))
  // - At scale === startScale: (pivotX, pivotY) remains pinned while stem fills viewport
  const tx = pivotX * (1 - scale);
  const ty = pivotY * (1 - scale);
  groupEl.setAttribute(
    'transform',
    `matrix(${scale.toFixed(4)} 0 0 ${scale.toFixed(4)} ${tx.toFixed(2)} ${ty.toFixed(2)})`
  );
}

export function ParallaxTextMaskHero() {
  const maskId = `monve-hero-mask-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const imgRef = useRef(null);
  const maskGroupRef = useRef(null);
  const maskPanelRef = useRef(null);
  const measureTextRef = useRef(null);
  const hintRef = useRef(null);
  const lastWidthRef = useRef(readViewportSize().width);

  const [viewport, setViewport] = useState(readViewportSize);
  const [reducedMotion, setReducedMotion] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  // Track live prefers-reduced-motion changes
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = (event) => setReducedMotion(event.matches);
    mq.addEventListener?.('change', handleChange);
    return () => mq.removeEventListener?.('change', handleChange);
  }, []);

  // Rebuild strictly on width change so mobile address-bar resizing never jitters
  useEffect(() => {
    const handleResize = () => {
      const nextWidth = window.innerWidth;
      if (nextWidth !== lastWidthRef.current) {
        lastWidthRef.current = nextWidth;
        setViewport({ width: nextWidth, height: window.innerHeight });
      }
    };
    window.addEventListener('resize', handleResize, { passive: true });
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Wire Lenis inertia scrolling directly into GSAP's ticker
  useEffect(() => {
    if (reducedMotion) return undefined;

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.4,
    });

    const onLenisScroll = () => {
      ScrollTrigger.update();
    };
    lenis.on('scroll', onLenisScroll);

    const onTicker = (time) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(onTicker);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(onTicker);
      lenis.off('scroll', onLenisScroll);
      lenis.destroy();
    };
  }, [reducedMotion]);

  // Build pinned GSAP ScrollTrigger zoom-out timeline with direct SVG matrix math
  useLayoutEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const img = imgRef.current;
    const maskGroup = maskGroupRef.current;
    const measureEl = measureTextRef.current;
    const hint = hintRef.current;

    if (!section || !stage || !img || !maskGroup || !measureEl) return undefined;

    if (reducedMotion) {
      applyMaskMatrix(maskGroup, 1, 0, 0);
      gsap.set(maskPanelRef.current, { opacity: 1 });
      gsap.set(img, { scale: 1, opacity: 1 });
      gsap.set(stage, { y: 0, opacity: 1 });
      return undefined;
    }

    let cancelled = false;
    let ctx;

    const buildTimeline = () => {
      if (cancelled || !sectionRef.current || !measureTextRef.current || !maskGroupRef.current) {
        return;
      }
      ctx?.revert();

      const { vw, vh, centerX, centerY } = getHeroMetrics(viewport.width, viewport.height);
      const { pivotX, pivotY, startScale } = computeGlyphPivot(
        measureTextRef.current,
        vw,
        vh,
        centerX,
        centerY
      );

      // Apply exact initial matrix synchronously before the first painted frame
      const maskProxy = { scale: startScale };
      applyMaskMatrix(maskGroupRef.current, startScale, pivotX, pivotY);

      ctx = gsap.context(() => {
        gsap.set(imgRef.current, {
          scale: 1.12,
          transformOrigin: '50% 50%',
          force3D: true,
        });
        gsap.set(maskPanelRef.current, {
          opacity: 0,
          force3D: true,
        });
        gsap.set(stageRef.current, {
          y: 0,
          opacity: 1,
          force3D: true,
        });
        if (hint) {
          gsap.set(hint, { opacity: 1, y: 0, force3D: true });
        }

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 60px',
            end: '+=250%',
            scrub: 0.6,
            pin: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        if (hint) {
          tl.to(
            hint,
            {
              opacity: 0,
              y: -14,
              duration: 0.2,
              ease: 'power1.out',
              force3D: true,
            },
            0
          );
        }

        // Fade the theme-aware masked panel in seamlessly over opening edges (prevents Skia clamp slivers at scrollY=0)
        tl.to(
          maskPanelRef.current,
          {
            opacity: 1,
            duration: 0.24,
            ease: 'power1.out',
            force3D: true,
          },
          0
        )
          // Zoom out native SVG <text> mask hole from 60x inside 'N' stem down to exact 1x center
          .to(
            maskProxy,
            {
              scale: 1,
              duration: 1.5,
              ease: 'power2.out',
              onUpdate: () => {
                applyMaskMatrix(maskGroupRef.current, maskProxy.scale, pivotX, pivotY);
              },
            },
            0
          )
          // Subtle parallax scale on the real <img> behind the mask (1.12 -> 1)
          .to(
            imgRef.current,
            {
              scale: 1,
              duration: 1.5,
              ease: 'power1.out',
              force3D: true,
            },
            0
          )
          // Brief hold at scale(1), then glide hero up 120px and fade cleanly into #about
          .to(
            stageRef.current,
            {
              y: -120,
              opacity: 0,
              duration: 0.8,
              ease: 'power2.in',
              force3D: true,
            },
            '+=0.25'
          );
      }, sectionRef);

      ScrollTrigger.refresh();
    };

    buildTimeline();
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) buildTimeline();
      });
    }

    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, [viewport.width, reducedMotion]);

  const { vw, vh, fontSize, letterSpacing, centerX, centerY } = getHeroMetrics(
    viewport.width,
    viewport.height
  );

  return (
    <section
      ref={sectionRef}
      id="hero"
      aria-label="MONVE hero showcase"
      data-testid="parallax-text-mask-hero"
      className="relative w-full h-[calc(100svh-60px)] bg-[var(--monve-bg)] overflow-hidden"
    >
      <div
        ref={stageRef}
        className="relative w-full h-full flex items-center justify-center will-change-transform"
      >
        {/* Real responsive <img> (no CSS background-image) with WebP + JPEG fallback */}
        <picture className="absolute inset-0 w-full h-full block">
          <source
            type="image/webp"
            srcSet="/images/monve-showcase-1920.webp 1920w, /images/monve-showcase-2560.webp 2560w, /images/monve-showcase-3840.webp 3840w"
            sizes="100vw"
          />
          <img
            ref={imgRef}
            src="/images/monve-showcase-1920.jpg"
            srcSet="/images/monve-showcase-1920.jpg 1920w, /images/monve-showcase-2560.jpg 2560w, /images/monve-showcase-3840.jpg 3840w"
            sizes="100vw"
            width="3840"
            height="2160"
            draggable={false}
            alt="Daylight MONVE showcase on terrazzo plinths featuring running sneakers, gaming console, controller, VR headset, headphones, monitor, PC tower, phone, smartwatch, and keyboard"
            fetchPriority="high"
            decoding="async"
            className="w-full h-full object-cover object-center will-change-transform select-none"
          />
        </picture>

        {/* Theme-aware soft photo veil: deeper in dark mode, airy in light mode */}
        <div
          aria-hidden="true"
          className="monve-hero-veil absolute inset-0 pointer-events-none"
          style={{ background: 'var(--monve-hero-veil)' }}
        />

        {/* Native SVG <mask> with real <text>: white keeps theme panel, black punches razor-sharp hole */}
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none select-none"
          viewBox={`0 0 ${vw} ${vh}`}
          preserveAspectRatio="xMidYMid slice"
          role="img"
          aria-label="MONVE"
        >
          <defs>
            <mask
              id={maskId}
              maskUnits="userSpaceOnUse"
              x="0"
              y="0"
              width={vw}
              height={vh}
            >
              <rect x="0" y="0" width={vw} height={vh} fill="#ffffff" />
              <g ref={maskGroupRef} transform="matrix(1 0 0 1 0 0)">
                <text
                  x={centerX}
                  y={centerY}
                  dominantBaseline="central"
                  textAnchor="middle"
                  fill="#000000"
                  fontFamily="'Plus Jakarta Sans', system-ui, -apple-system, sans-serif"
                  fontWeight="800"
                  fontSize={fontSize}
                  letterSpacing={letterSpacing}
                >
                  {HERO_WORD}
                </text>
              </g>
            </mask>
          </defs>

          <rect
            ref={maskPanelRef}
            x="0"
            y="0"
            width={vw}
            height={vh}
            style={{ fill: 'var(--monve-hero-panel)' }}
            mask={`url(#${maskId})`}
          />

          {/* Invisible root-level twin <text> solely for reliable cross-browser getExtentOfChar() */}
          <text
            ref={measureTextRef}
            x={centerX}
            y={centerY}
            dominantBaseline="central"
            textAnchor="middle"
            fill="none"
            opacity="0"
            aria-hidden="true"
            fontFamily="'Plus Jakarta Sans', system-ui, -apple-system, sans-serif"
            fontWeight="800"
            fontSize={fontSize}
            letterSpacing={letterSpacing}
          >
            {HERO_WORD}
          </text>
        </svg>

        {/* Subtle scroll hint (hidden for reduced-motion static hero) */}
        {!reducedMotion && (
          <div
            ref={hintRef}
            className="absolute bottom-10 sm:bottom-12 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-1.5 text-xs text-white/95 drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)] pointer-events-none select-none"
          >
            <span>Scroll to explore</span>
            <ChevronDown
              className="w-4 h-4 monve-scroll-hint-bob"
              aria-hidden="true"
            />
          </div>
        )}
      </div>
    </section>
  );
}
