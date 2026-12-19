import { useCallback, useEffect, useRef, useState } from 'react';
import { MonveLogo } from './MonveLogo.jsx';

const FADE_START_MS = 1300;
const UNMOUNT_MS = 1800;

// In-memory per page load: plays on every fresh load or refresh (F5),
// but never replays when navigating between routes inside the SPA.
let hasPlayedIntroThisLoad = false;

function shouldPlayIntro() {
  if (typeof window === 'undefined') return false;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) {
    return false;
  }
  return !hasPlayedIntroThisLoad;
}

export function IntroCurtain() {
  const [phase, setPhase] = useState(() => (shouldPlayIntro() ? 'playing' : 'done'));
  const shouldRunRef = useRef(phase === 'playing');

  const dismiss = useCallback(() => {
    hasPlayedIntroThisLoad = true;
    setPhase('done');
  }, []);

  useEffect(() => {
    if (!shouldRunRef.current) return undefined;
    hasPlayedIntroThisLoad = true;

    const fadeTimer = window.setTimeout(() => {
      setPhase((curr) => (curr === 'playing' ? 'exiting' : curr));
    }, FADE_START_MS);

    const doneTimer = window.setTimeout(() => {
      setPhase('done');
    }, UNMOUNT_MS);

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        dismiss();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(doneTimer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [dismiss]);

  if (phase === 'done') return null;

  const isExiting = phase === 'exiting';

  return (
    <div
      data-testid="monve-intro-curtain"
      role="presentation"
      className={`monve-intro-curtain fixed inset-0 z-[90] flex flex-col items-center justify-center bg-[var(--monve-bg)] overflow-hidden ${
        isExiting ? 'monve-intro-curtain--exit pointer-events-none' : 'pointer-events-auto'
      }`}
    >
      <div
        className={`flex flex-col items-center gap-6 px-6 ${
          isExiting ? 'monve-intro-brand--exit' : 'monve-intro-brand'
        }`}
      >
        <MonveLogo
          variant="wordmark"
          height={64}
          label="MONVE"
          className="w-[min(66vw,460px)] h-auto"
        />
        <span
          aria-hidden="true"
          className="monve-intro-line block h-px w-[min(44vw,260px)] bg-[var(--monve-accent)]"
        />
      </div>

      <button
        type="button"
        data-testid="monve-intro-skip"
        onClick={dismiss}
        className="absolute bottom-8 right-6 md:right-12 text-xs text-[var(--monve-text-muted)] hover:text-[var(--monve-text)] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--monve-accent)]"
      >
        Skip
      </button>
    </div>
  );
}
