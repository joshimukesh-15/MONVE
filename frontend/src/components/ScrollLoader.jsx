import { useEffect, useRef } from 'react';
import { motion, useReducedMotion, useScroll, useSpring } from 'motion/react';

/**
 * Floating auto-hiding right-edge scroll loader thumb inspired by bbf.com/services.
 * Direct DOM transform updates inside passive scroll + on-demand RAF (zero React re-renders).
 */
export function FloatingScrollLoader() {
  const thumbRef = useRef(null);
  const trackRef = useRef(null);
  const idleTimerRef = useRef(null);
  const rafRef = useRef(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)'
    )?.matches;

    const updateThumb = (show = false) => {
      const thumb = thumbRef.current;
      const track = trackRef.current;
      if (!thumb || !track) return;

      const docEl = document.documentElement;
      const maxScroll = Math.max(0, docEl.scrollHeight - window.innerHeight);
      if (maxScroll <= 16) {
        thumb.style.opacity = '0';
        return;
      }

      const trackHeight = track.clientHeight;
      const ratio = window.innerHeight / docEl.scrollHeight;
      const thumbHeight = Math.max(48, Math.min(168, trackHeight * ratio));
      const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      const maxTravel = Math.max(0, trackHeight - thumbHeight);
      const translateY = progress * maxTravel;

      thumb.style.height = `${thumbHeight.toFixed(1)}px`;
      thumb.style.transform = `translate3d(0, ${translateY.toFixed(1)}px, 0)`;

      if (show) {
        thumb.style.opacity = '0.82';
        if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
        idleTimerRef.current = window.setTimeout(() => {
          if (thumbRef.current) {
            thumbRef.current.style.opacity = '0';
          }
        }, 850);
      }
    };

    const scheduleUpdate = (show) => {
      if (rafRef.current !== null) return;
      rafRef.current = window.requestAnimationFrame(() => {
        rafRef.current = null;
        updateThumb(show);
      });
    };

    const onScroll = () => scheduleUpdate(true);
    const onResize = () => scheduleUpdate(false);

    if (prefersReducedMotion && thumbRef.current) {
      thumbRef.current.style.transition = 'none';
    }

    updateThumb(false);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <div
      ref={trackRef}
      aria-hidden="true"
      className="no-print pointer-events-none fixed right-1.5 top-2 bottom-2 z-[75] w-[5px]"
    >
      <div
        ref={thumbRef}
        data-testid="floating-scroll-loader"
        className="w-full rounded-full bg-[var(--monve-accent)]"
        style={{
          height: '96px',
          opacity: 0,
          transform: 'translate3d(0, 0, 0)',
          transition: 'opacity 260ms ease',
          willChange: 'transform, opacity',
        }}
      />
    </div>
  );
}

/**
 * 2px top scroll progress loader anchored cleanly along the bottom border of the sticky Navbar.
 */
export function ScrollProgressLine() {
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      data-testid="scroll-progress-line"
      style={
        shouldReduceMotion
          ? { scaleX: scrollYProgress, transformOrigin: '0% 50%' }
          : { scaleX, transformOrigin: '0% 50%', willChange: 'transform' }
      }
      className="pointer-events-none absolute bottom-0 left-0 right-0 h-[2px] bg-[var(--monve-accent)]"
    />
  );
}
