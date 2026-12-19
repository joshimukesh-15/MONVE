/*
 * MONVE brand mark and custom geometric wordmark.
 * Static vector SVG driven entirely by --monve-* theme tokens.
 *
 * Variants:
 * - "lockup"   (default): squircle M mark + wordmark aligned horizontally
 * - "mark":               squircle M crest only
 * - "wordmark":           custom geometric MONVE wordmark only
 * - "stacked":            centered M crest above wordmark
 */

const SQUIRCLE_OUTER =
  'M50 2 C81 2, 98 19, 98 50 C98 81, 81 98, 50 98 C19 98, 2 81, 2 50 C2 19, 19 2, 50 2 Z';

const SQUIRCLE_INNER_FRAME =
  'M50 7.5 C77.5 7.5, 92.5 22.5, 92.5 50 C92.5 77.5, 77.5 92.5, 50 92.5 C22.5 92.5, 7.5 77.5, 7.5 50 C7.5 22.5, 22.5 7.5, 50 7.5 Z';

// Optically balanced filled M monogram (100x100 coordinate space)
const MARK_M_PATH =
  'M22 73L22 27L29.71 27L50 59.41L70.29 27L78 27L78 73L69.8 73L69.8 42.11L51.4 71.5L48.6 71.5L30.2 42.11L30.2 73Z';

// Custom geometric MONVE wordmark (624x104 coordinate space, cap-height y=2..102)
const WORDMARK_PATHS = {
  m: 'M0 100L0 0L11.09 0L51 69.79L90.91 0L102 0L102 100L90.2 100L90.2 22.59L52.8 88L49.2 88L11.8 22.59L11.8 100Z',
  n: 'M294 100L294 0L306.88 0L366.2 83.25L366.2 0L378 0L378 100L365.12 100L305.8 16.75L305.8 100Z',
  v: 'M422 0L434.1 0L468 83.1L501.9 0L514 0L473.2 100L462.8 100Z',
  e: 'M556 0H624V10.2H567.8V43H612V53.2H567.8V89.8H624V100H556Z',
};

export function MonveLogo({
  variant = 'lockup',
  height = 36,
  className = '',
  label = 'MONVE',
  showFrame = true,
}) {
  const mark = (
    <g>
      <path d={SQUIRCLE_OUTER} fill="var(--monve-accent)" />
      {showFrame && (
        <path
          d={SQUIRCLE_INNER_FRAME}
          fill="none"
          stroke="var(--monve-bg)"
          strokeOpacity="0.22"
          strokeWidth="1.25"
        />
      )}
      <path d={MARK_M_PATH} fill="var(--monve-bg)" />
    </g>
  );

  const word = (
    <g fill="var(--monve-text)">
      <path d={WORDMARK_PATHS.m} />
      <path
        fillRule="evenodd"
        d="M197 -1.8A51 51.8 0 1 0 197 101.8A51 51.8 0 1 0 197 -1.8ZM197 8.6A39.2 41.4 0 1 1 197 91.4A39.2 41.4 0 1 1 197 8.6Z"
      />
      <path d={WORDMARK_PATHS.n} />
      <path d={WORDMARK_PATHS.v} />
      <path d={WORDMARK_PATHS.e} />
    </g>
  );

  const common = {
    role: 'img',
    'aria-label': label,
    height,
    className,
    style: { display: 'block', width: 'auto' },
  };

  if (variant === 'mark') {
    return (
      <svg viewBox="0 0 100 100" {...common}>
        {mark}
      </svg>
    );
  }

  if (variant === 'wordmark') {
    return (
      <svg viewBox="0 -4 624 108" {...common}>
        {word}
      </svg>
    );
  }

  if (variant === 'stacked') {
    return (
      <svg viewBox="0 0 264 152" {...common}>
        <g transform="translate(86 0) scale(0.92)">{mark}</g>
        <g transform="translate(4 114) scale(0.41)">{word}</g>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 388 100" {...common}>
      {mark}
      <g transform="translate(132 29.5) scale(0.41)">{word}</g>
    </svg>
  );
}
