const HEADLINE_PHRASES = [
  'Italian calfskin',
  'Tailored wool',
  'Titanium headphones',
  'Made in small runs',
  'Tokyo, Copenhagen, San Francisco',
];

function DiamondSeparator({ compact }) {
  const size = compact ? 7 : 10;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 12 12"
      fill="none"
      aria-hidden="true"
      className="shrink-0 mx-6 md:mx-10"
      style={{ color: 'var(--monve-accent)' }}
    >
      <path
        d="M6 0.75L11.25 6L6 11.25L0.75 6L6 0.75Z"
        stroke="currentColor"
        strokeWidth="1"
      />
    </svg>
  );
}

function MarqueeTrack({ compact, isDuplicate = false }) {
  return (
    <div
      aria-hidden={isDuplicate ? 'true' : undefined}
      className={`monve-marquee-track ${
        isDuplicate ? 'monve-marquee-track-duplicate' : ''
      }`}
    >
      {HEADLINE_PHRASES.map((phrase, index) => (
        <div
          key={`${isDuplicate ? 'dup' : 'main'}-${phrase}`}
          className="inline-flex items-center shrink-0"
        >
          <span
            className={`font-serif-display leading-none tracking-[-0.02em] text-[var(--monve-text)] whitespace-nowrap ${
              index % 2 === 1 ? 'italic' : ''
            } ${compact ? 'text-lg md:text-2xl' : ''}`}
            style={
              compact
                ? undefined
                : { fontSize: 'clamp(44px, 7vw, 104px)' }
            }
          >
            {phrase}
          </span>
          <DiamondSeparator compact={compact} />
        </div>
      ))}
    </div>
  );
}

export function HeadlineMarquee({ variant = 'default' }) {
  const compact = variant === 'compact';

  return (
    <section
      aria-label="MONVE headlines"
      tabIndex={0}
      className={`monve-marquee-section bg-[var(--monve-bg)] border-y border-[var(--monve-border)] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--monve-accent)] ${
        compact ? 'py-3.5 md:py-4' : 'py-8 md:py-12'
      }`}
    >
      <div className="monve-marquee-viewport">
        <div className="monve-marquee-tracks">
          <MarqueeTrack compact={compact} />
          <MarqueeTrack compact={compact} isDuplicate />
        </div>
      </div>
    </section>
  );
}
