import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Heart } from 'lucide-react';

/**
 * Pure monochrome hairline-ripple + spring heart toggle.
 * Only animates on actual state transitions after mount (never bursts on page load).
 */
export function WishlistHeartButton({
  saved,
  onClick,
  ariaLabel,
  className = '',
  iconClassName = 'w-3.5 h-3.5',
  testId,
}) {
  const shouldReduceMotion = useReducedMotion();
  const prevSavedRef = useRef(saved);
  const [pulseState, setPulseState] = useState({ count: 0, dir: 'none' });

  useEffect(() => {
    if (prevSavedRef.current === saved) return;
    const dir = saved ? 'save' : 'unsave';
    prevSavedRef.current = saved;
    setPulseState((prev) => ({ count: prev.count + 1, dir }));
  }, [saved]);

  return (
    <motion.button
      type="button"
      data-testid={testId}
      onClick={onClick}
      aria-label={ariaLabel}
      aria-pressed={saved}
      whileTap={shouldReduceMotion ? undefined : { scale: 0.84 }}
      transition={{ type: 'spring', stiffness: 520, damping: 24 }}
      className={`relative overflow-visible ${className}`}
    >
      {/* Expanding monochrome hairline ring on save */}
      <AnimatePresence>
        {!shouldReduceMotion && pulseState.dir === 'save' && pulseState.count > 0 && (
          <motion.span
            key={`ring-${pulseState.count}`}
            aria-hidden="true"
            initial={{ scale: 0.55, opacity: 0.65 }}
            animate={{ scale: 1.62, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.46, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute inset-0 squircle-sm border border-[var(--monve-accent)]"
          />
        )}
      </AnimatePresence>

      {/* Heart icon spring pop on save / calm settle on unsave */}
      <motion.span
        key={`heart-${pulseState.count}`}
        aria-hidden="true"
        className="flex items-center justify-center"
        initial={false}
        animate={
          shouldReduceMotion || pulseState.dir === 'none'
            ? { scale: 1 }
            : pulseState.dir === 'save'
            ? { scale: [1, 1.34, 0.92, 1] }
            : { scale: [1, 0.78, 1] }
        }
        transition={
          pulseState.dir === 'save'
            ? { duration: 0.42, ease: [0.22, 1, 0.36, 1] }
            : { duration: 0.24, ease: [0.22, 1, 0.36, 1] }
        }
      >
        <Heart
          className={`transition-colors duration-200 ${iconClassName} ${
            saved
              ? 'fill-[var(--monve-accent)] text-[var(--monve-accent)]'
              : 'text-[var(--monve-text)]'
          }`}
        />
      </motion.span>
    </motion.button>
  );
}

/**
 * Directional vertical digit / price roll for steppers and counters.
 */
export function RollingNumber({ value, display, className = '' }) {
  const shouldReduceMotion = useReducedMotion();
  const prevValueRef = useRef(value);
  const direction = value >= prevValueRef.current ? 1 : -1;

  useEffect(() => {
    prevValueRef.current = value;
  }, [value]);

  const text = display !== undefined ? display : String(value);

  if (shouldReduceMotion) {
    return <span className={`inline-block tabular-nums ${className}`}>{text}</span>;
  }

  return (
    <span className={`relative inline-grid overflow-hidden align-bottom tabular-nums ${className}`}>
      <AnimatePresence mode="popLayout" initial={false} custom={direction}>
        <motion.span
          key={text}
          custom={direction}
          initial={{ y: direction * 11, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: direction * -11, opacity: 0 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="col-start-1 row-start-1 inline-block"
        >
          {text}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/**
 * Crisp stroke-drawn checkmark for Add to Bag confirmation states.
 */
export function AnimatedCheckmark({ className = 'w-4 h-4' }) {
  const shouldReduceMotion = useReducedMotion();
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <motion.path
        d="M3.25 8.5L6.5 11.75L12.75 4.75"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={shouldReduceMotion ? { pathLength: 1 } : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      />
    </svg>
  );
}

/**
 * Shared Add-to-Bag button label swapper with vertical settle + checkmark draw.
 */
export function AddToBagLabel({ added, outOfStock, defaultContent }) {
  const shouldReduceMotion = useReducedMotion();
  const stateKey = outOfStock ? 'out' : added ? 'added' : 'default';

  return (
    <span className="relative inline-flex items-center justify-center overflow-hidden min-h-[1.25rem] w-full">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={stateKey}
          initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
          transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
          className="inline-flex items-center justify-center gap-2 whitespace-nowrap"
        >
          {outOfStock ? (
            'Out of Stock'
          ) : added ? (
            <>
              <AnimatedCheckmark className="w-4 h-4 shrink-0" />
              <span>Added to Bag</span>
            </>
          ) : (
            defaultContent
          )}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

const CART_BURST_VECTORS = [
  { x: -58, y: -32, round: true },
  { x: -34, y: -56, round: false },
  { x: 0, y: -62, round: true },
  { x: 36, y: -52, round: false },
  { x: 60, y: -28, round: true },
  { x: -52, y: 12, round: false },
  { x: 54, y: 14, round: false },
  { x: -24, y: -28, round: true },
  { x: 26, y: -24, round: true },
];

/**
 * Interactive empty-bag cart illustration tuned to MONVE's monochrome palette.
 * - Rolls in with physically matched wheel spin
 * - Gentle idle suspension bounce, shadow pulse, and blinking eyes
 * - Floating category medallions covering Footwear, Apparel, Audio & Gaming
 * - Tap/click/Enter triggers a spring hop and pure-React sparkle burst
 */
export function EmptyBagMotion() {
  const shouldReduceMotion = useReducedMotion();
  const [hopping, setHopping] = useState(false);
  const [burstKey, setBurstKey] = useState(0);
  const hopTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (hopTimerRef.current) {
        window.clearTimeout(hopTimerRef.current);
      }
    };
  }, []);

  const triggerHop = () => {
    if (shouldReduceMotion) return;
    setHopping(false);
    window.requestAnimationFrame(() => {
      setHopping(true);
      setBurstKey((k) => k + 1);
    });
    if (hopTimerRef.current) {
      window.clearTimeout(hopTimerRef.current);
    }
    hopTimerRef.current = window.setTimeout(() => {
      setHopping(false);
    }, 640);
  };

  return (
    <button
      type="button"
      data-testid="empty-bag-animation"
      onClick={triggerHop}
      aria-label="Tap empty bag cart to bounce"
      title="Tap to bounce"
      className="relative w-56 h-44 mx-auto flex items-center justify-center cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--monve-accent)] squircle-card"
    >
      {/* Pure-React monochrome sparkle burst on tap (no DOM mutations) */}
      <AnimatePresence>
        {!shouldReduceMotion && burstKey > 0 && (
          <span
            key={`burst-${burstKey}`}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
          >
            {CART_BURST_VECTORS.map((vec, idx) => (
              <motion.span
                key={`dot-${burstKey}-${idx}`}
                initial={{ x: 0, y: 0, scale: 1, opacity: 0.9, rotate: 0 }}
                animate={{
                  x: vec.x,
                  y: vec.y,
                  scale: 0.18,
                  opacity: 0,
                  rotate: idx % 2 === 0 ? 120 : -140,
                }}
                exit={{ opacity: 0 }}
                transition={{
                  duration: 0.56,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className={`absolute w-1.5 h-1.5 bg-[var(--monve-text)] ${
                  vec.round ? 'rounded-full' : 'rounded-[1px]'
                }`}
              />
            ))}
          </span>
        )}
      </AnimatePresence>

      <svg
        viewBox="0 0 224 168"
        fill="none"
        className="w-full h-full overflow-visible"
        aria-hidden="true"
      >
        {/* Ground contact shadow synced with idle bounce */}
        <ellipse
          className="monve-cart-shadow"
          cx="112"
          cy="149"
          rx="52"
          ry="5.5"
          fill="var(--monve-text)"
        />

        {/* Floating category medallions representing all 4 MONVE departments */}
        {/* Footwear (Sneaker) */}
        <g className="monve-cart-float-1">
          <circle
            cx="50"
            cy="52"
            r="12.5"
            fill="var(--monve-surface)"
            stroke="var(--monve-text)"
            strokeWidth="1.4"
          />
          <path
            d="M43 55.5h14c.8 0 1.2-.6 1-1.3l-1.2-2.7-3.2-1.2-2.2-2.4c-.4-.4-1-.3-1.2.2-.5 1.3-1.8 1.9-3.1 1.5l-1.6-.4c-.7 1-1.1 2.6-1.1 4.6v.8c0 .5.4.9 1 .9z"
            stroke="var(--monve-text)"
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </g>

        {/* Apparel (Coat / Garment) */}
        <g className="monve-cart-float-2">
          <circle
            cx="89"
            cy="26"
            r="12.5"
            fill="var(--monve-surface)"
            stroke="var(--monve-text)"
            strokeWidth="1.4"
          />
          <path
            d="M84 21.5l3-1.5c.8.9 3.2.9 4 0l3 1.5 2 3.2-2.3 1.3-.8-1.5V32h-7.8v-7.5l-.8 1.5L82 24.7l2-3.2z"
            stroke="var(--monve-text)"
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </g>

        {/* Audio (Headphones) */}
        <g className="monve-cart-float-3">
          <circle
            cx="135"
            cy="26"
            r="12.5"
            fill="var(--monve-surface)"
            stroke="var(--monve-text)"
            strokeWidth="1.4"
          />
          <path
            d="M129 29v-2.2a6 6 0 0 1 12 0V29"
            stroke="var(--monve-text)"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <rect x="127.6" y="27.8" width="3" height="5.2" rx="1.4" fill="var(--monve-text)" />
          <rect x="139.4" y="27.8" width="3" height="5.2" rx="1.4" fill="var(--monve-text)" />
        </g>

        {/* Gaming (Controller) */}
        <g className="monve-cart-float-4">
          <circle
            cx="174"
            cy="52"
            r="12.5"
            fill="var(--monve-surface)"
            stroke="var(--monve-text)"
            strokeWidth="1.4"
          />
          <path
            d="M169.5 49h9c1.8 0 3.1 1.6 3.3 3.7l.2 1.8c.1 1-.7 1.8-1.7 1.5l-1.9-1.4h-8.8l-1.9 1.4c-1 .3-1.8-.5-1.7-1.5l.2-1.8c.2-2.1 1.5-3.7 3.3-3.7z"
            stroke="var(--monve-text)"
            strokeWidth="1.25"
            strokeLinejoin="round"
            fill="none"
          />
          <circle cx="171.2" cy="52.4" r="0.85" fill="var(--monve-text)" />
          <circle cx="176.8" cy="52.4" r="0.85" fill="var(--monve-text)" />
        </g>

        {/* Subtle geometric twinkle stars */}
        <path
          className="monve-cart-sparkle-1"
          d="M112 42 L113.4 37.5 L114.8 42 L119.3 43.4 L114.8 44.8 L113.4 49.3 L112 44.8 L107.5 43.4 Z"
          fill="var(--monve-text-muted)"
        />
        <circle
          className="monve-cart-sparkle-2"
          cx="166"
          cy="82"
          r="2.2"
          fill="var(--monve-text-muted)"
        />

        {/* Rolling cart assembly with physically connected struts and axles */}
        <g className="monve-cart-roller">
          <g className={`monve-cart-body ${hopping ? 'monve-cart-body--hop' : ''}`}>
            {/* Handle + continuous rear spine + lower chassis deck */}
            <path
              d="M44 68 H58 L75 128 H153"
              stroke="var(--monve-text)"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Handle grip sleeve */}
            <line
              x1="44"
              y1="68"
              x2="55"
              y2="68"
              stroke="var(--monve-accent)"
              strokeWidth="5"
              strokeLinecap="round"
            />

            {/* Trapezoidal cart basket seated directly above chassis deck */}
            <path
              d="M62 78 H165 L155 119 H73 Z"
              fill="var(--monve-surface)"
              stroke="var(--monve-text)"
              strokeWidth="2.6"
              strokeLinejoin="round"
            />

            {/* Subtle interior rim hairline */}
            <line
              x1="65"
              y1="85"
              x2="162.5"
              y2="85"
              stroke="var(--monve-text)"
              strokeWidth="1.6"
              strokeOpacity="0.28"
              strokeLinecap="round"
            />

            {/* Evenly interpolated vertical wire grid bars matching trapezoid slope */}
            <line x1="87.5" y1="86" x2="93.5" y2="117" stroke="var(--monve-text)" strokeWidth="1.2" strokeOpacity="0.16" />
            <line x1="113.5" y1="86" x2="114" y2="117" stroke="var(--monve-text)" strokeWidth="1.2" strokeOpacity="0.16" />
            <line x1="139.5" y1="86" x2="134.5" y2="117" stroke="var(--monve-text)" strokeWidth="1.2" strokeOpacity="0.16" />

            {/* Expressive blinking face centered inside basket */}
            <circle className="monve-cart-eye" cx="101.5" cy="99.5" r="2.7" fill="var(--monve-text)" />
            <circle className="monve-cart-eye" cx="126.5" cy="99.5" r="2.7" fill="var(--monve-text)" />
            <path
              d="M108 106.5 Q114 112 120 106.5"
              stroke="var(--monve-text)"
              strokeWidth="2.1"
              strokeLinecap="round"
              fill="none"
            />

            {/* Vertical front basket strut meeting lower deck */}
            <line
              x1="155"
              y1="119"
              x2="152"
              y2="128"
              stroke="var(--monve-text)"
              strokeWidth="2.4"
              strokeLinecap="round"
            />

            {/* Caster forks connecting deck (y=128) cleanly to wheel hubs (cy=140) */}
            <line x1="86" y1="128" x2="86" y2="140" stroke="var(--monve-text)" strokeWidth="2.6" strokeLinecap="round" />
            <line x1="142" y1="128" x2="142" y2="140" stroke="var(--monve-text)" strokeWidth="2.6" strokeLinecap="round" />

            {/* Left rolling wheel (r=9 -> rests squarely on shadow at y=149) */}
            <g className="monve-cart-wheel">
              <circle cx="86" cy="140" r="9" fill="var(--monve-text)" />
              <circle cx="86" cy="140" r="3.8" fill="var(--monve-surface)" />
              <line x1="86" y1="131.5" x2="86" y2="136.2" stroke="var(--monve-surface)" strokeWidth="1.6" strokeLinecap="round" />
              <line x1="86" y1="143.8" x2="86" y2="148.5" stroke="var(--monve-surface)" strokeWidth="1.6" strokeLinecap="round" />
            </g>

            {/* Right rolling wheel (r=9 -> rests squarely on shadow at y=149) */}
            <g className="monve-cart-wheel">
              <circle cx="142" cy="140" r="9" fill="var(--monve-text)" />
              <circle cx="142" cy="140" r="3.8" fill="var(--monve-surface)" />
              <line x1="142" y1="131.5" x2="142" y2="136.2" stroke="var(--monve-surface)" strokeWidth="1.6" strokeLinecap="round" />
              <line x1="142" y1="143.8" x2="142" y2="148.5" stroke="var(--monve-surface)" strokeWidth="1.6" strokeLinecap="round" />
            </g>
          </g>
        </g>
      </svg>
    </button>
  );
}

/**
 * Monochrome ring + drawn checkmark confirming order placement inside the bag drawer.
 */
export function OrderSuccessBadge() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      aria-hidden="true"
      initial={shouldReduceMotion ? { scale: 1 } : { scale: 0.78, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 420, damping: 26 }}
      className="w-12 h-12 rounded-full border border-[var(--monve-accent)] flex items-center justify-center text-[var(--monve-accent)]"
    >
      <AnimatedCheckmark className="w-5 h-5" />
    </motion.div>
  );
}
