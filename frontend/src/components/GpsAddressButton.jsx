import { useState } from 'react';
import { Loader2, LocateFixed } from 'lucide-react';
import { detectAddressFromGps } from '../utils/geolocation.js';

export function GpsAddressButton({ onDetected, testId = 'gps-autofill-btn' }) {
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null); // { tone: 'success' | 'error', text: string }

  const handleClick = async () => {
    if (loading) return;
    setLoading(true);
    setStatus(null);
    try {
      const detected = await detectAddressFromGps();
      onDetected?.(detected);
      setStatus({
        tone: 'success',
        text: 'Address filled from your current location. Check details before saving.',
      });
    } catch (err) {
      setStatus({
        tone: 'error',
        text: err?.message || 'Unable to detect your location. Enter your address manually.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-1.5">
      <button
        type="button"
        data-testid={testId}
        onClick={handleClick}
        disabled={loading}
        className="inline-flex items-center gap-2 px-3.5 py-2 squircle-btn bg-[var(--monve-surface)] border border-[var(--monve-border)] text-xs font-medium text-[var(--monve-text)] hover:border-[var(--monve-border-strong)] transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-wait focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--monve-accent)]"
      >
        {loading ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin text-[var(--monve-accent)]" aria-hidden="true" />
        ) : (
          <LocateFixed className="w-3.5 h-3.5 text-[var(--monve-accent)]" aria-hidden="true" />
        )}
        <span>{loading ? 'Detecting location...' : 'Use current location'}</span>
      </button>

      {status && (
        <p
          role={status.tone === 'error' ? 'alert' : 'status'}
          data-testid={`${testId}-status`}
          className={`text-xs ${
            status.tone === 'error'
              ? 'text-[var(--monve-danger)]'
              : 'text-[var(--monve-text-muted)]'
          }`}
        >
          {status.text}
        </p>
      )}
    </div>
  );
}
