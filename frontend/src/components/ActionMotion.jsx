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
