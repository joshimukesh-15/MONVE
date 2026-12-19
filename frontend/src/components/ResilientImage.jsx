import { useState } from 'react';
import { Headphones } from 'lucide-react';

export function ResilientImage({
  src,
  alt,
  className = '',
  style,
  loading = 'eager',
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        style={style}
        className={`flex flex-col items-center justify-center bg-[var(--monve-media-bg)] text-[var(--monve-accent)] border border-[var(--monve-border)] p-6 text-center ${className}`}
      >
        <Headphones className="w-8 h-8 mb-2 opacity-80" aria-hidden="true" />
        <span className="text-xs font-medium text-[var(--monve-text)] max-w-[20ch] leading-snug">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading={loading}
      decoding="async"
      style={style}
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
