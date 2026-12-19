import { useState } from 'react';
import { X } from 'lucide-react';

// TODO: confirm real shipping policy and free-shipping threshold before launch.
const ANNOUNCEMENT_MESSAGE = 'Free shipping on orders over $250';
const DISMISS_KEY = 'monve_announcement_dismissed';

function readDismissed() {
  try {
    return window.sessionStorage.getItem(DISMISS_KEY) === '1';
  } catch {
    return false;
  }
}

export function AnnouncementBar() {
  const [dismissed, setDismissed] = useState(readDismissed);

  if (dismissed) return null;

  const handleDismiss = () => {
    setDismissed(true);
    try {
      window.sessionStorage.setItem(DISMISS_KEY, '1');
    } catch {
      // Ignore restricted sessionStorage access
    }
  };

  return (
    <div
      data-testid="announcement-bar"
      className="no-print relative h-9 px-10 bg-[var(--monve-surface)] border-b border-[var(--monve-border)] flex items-center justify-center text-xs text-[var(--monve-text)]"
    >
      <p className="truncate">{ANNOUNCEMENT_MESSAGE}</p>
      <button
        type="button"
        onClick={handleDismiss}
        aria-label="Dismiss announcement"
        className="absolute right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-[6px] flex items-center justify-center text-[var(--monve-text-muted)] hover:text-[var(--monve-text)] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--monve-accent)]"
      >
        <X className="w-3.5 h-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
