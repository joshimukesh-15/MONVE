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

/**
 * Flipkart-inspired minimalist monochrome empty-bag line animation:
 * gentle floating tote, dropping parcel outline, and breathing floor shadow.
 */
export function EmptyBagMotion() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div
      data-testid="empty-bag-animation"
      aria-hidden="true"
      className="relative w-24 h-24 flex items-center justify-center"
    >
      <svg viewBox="0 0 96 96" fill="none" className="w-24 h-24 overflow-visible">
        {/* Ground contact shadow pulsing gently in sync with the tote float */}
        <motion.ellipse
          cx="48"
          cy="84"
          rx="24"
          ry="3.2"
          fill="currentColor"
          className="text-[var(--monve-text)]"
          initial={{ opacity: 0.16, scaleX: 1 }}
          animate={
            shouldReduceMotion
              ? { opacity: 0.14, scaleX: 1 }
              : { opacity: [0.18, 0.08, 0.18], scaleX: [1, 0.86, 1] }
          }
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '48px 84px' }}
        />

        {/* Dropping parcel cube floating gently into the open tote */}
        {!shouldReduceMotion && (
          <motion.g
            initial={{ y: -14, opacity: 0, rotate: -6 }}
            animate={{
              y: [-14, 2, 16, 16],
              opacity: [0, 0.9, 0, 0],
              rotate: [-6, 0, 4, 4],
            }}
            transition={{
              duration: 2.8,
              repeat: Infinity,
              repeatDelay: 0.4,
              times: [0, 0.35, 0.72, 1],
              ease: [0.22, 1, 0.36, 1],
            }}
            style={{ transformOrigin: '48px 26px' }}
          >
            <rect
              x="41"
              y="18"
              width="14"
              height="12"
              rx="2.5"
              stroke="currentColor"
              strokeWidth="1.4"
              className="text-[var(--monve-accent)]"
              fill="var(--monve-bg)"
            />
            <line
              x1="48"
              y1="18"
              x2="48"
              y2="30"
              stroke="currentColor"
              strokeWidth="1.1"
              className="text-[var(--monve-accent)]"
              strokeOpacity="0.6"
            />
          </motion.g>
        )}

        {/* Minimalist floating tote bag outline */}
        <motion.g
          initial={{ y: 0 }}
          animate={shouldReduceMotion ? { y: 0 } : { y: [0, -4, 0] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        >
          {/* Back handle arc */}
          <path
            d="M36 39V32C36 25.4 41.4 20 48 20C54.6 20 60 25.4 60 32V39"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            className="text-[var(--monve-text-subtle)]"
          />

          {/* Tote body */}
          <path
            d="M27 39H69L72 74C72.2 76.4 70.3 78.5 67.9 78.5H28.1C25.7 78.5 23.8 76.4 24 74L27 39Z"
            fill="var(--monve-surface)"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
            className="text-[var(--monve-text)]"
          />

          {/* Minimal interior fold line */}
          <line
            x1="28"
            y1="45"
            x2="68"
            y2="45"
            stroke="currentColor"
            strokeWidth="1"
            strokeOpacity="0.22"
            strokeDasharray="3 3"
            className="text-[var(--monve-text)]"
          />

          {/* Subtle stitched dots for handles */}
          <circle cx="36" cy="45" r="1.4" fill="currentColor" className="text-[var(--monve-text)]" />
          <circle cx="60" cy="45" r="1.4" fill="currentColor" className="text-[var(--monve-text)]" />
        </motion.g>
      </svg>
    </div>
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
