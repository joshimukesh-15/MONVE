import { useState } from 'react';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function NewsletterBlock() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle'); // 'idle' | 'success' | 'error'

  const handleSubmit = (event) => {
    event.preventDefault();
    const cleaned = email.trim();
    if (!EMAIL_PATTERN.test(cleaned)) {
      setStatus('error');
      return;
    }

    // TODO: connect to newsletter subscription API endpoint (POST /api/newsletter).
    setStatus('success');
    setEmail('');
  };

  return (
    <section
      aria-label="Newsletter signup"
      className="no-print bg-[var(--monve-bg)] border-t border-[var(--monve-border)] py-20 md:py-24 transition-colors duration-200"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
        <div className="lg:col-span-6 space-y-3">
          <h2 className="font-serif-display text-3xl sm:text-4xl font-semibold text-[var(--monve-text)] leading-tight">
            Letters from the atelier
          </h2>
          <p className="text-sm sm:text-[15px] text-[var(--monve-text-muted)] leading-relaxed max-w-[46ch]">
            New releases and studio notes, a few times a year.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="lg:col-span-6 w-full max-w-lg lg:ml-auto space-y-2.5"
        >
          <label
            htmlFor="newsletter-email"
            className="block text-xs font-medium text-[var(--monve-text-muted)]"
          >
            Email address
          </label>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              id="newsletter-email"
              data-testid="newsletter-email-input"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (status !== 'idle') setStatus('idle');
              }}
              placeholder="name@example.com"
              className="flex-1 px-4 py-3 squircle-sm bg-[var(--monve-surface)] border border-[var(--monve-border)] text-sm text-[var(--monve-text)] placeholder:text-[var(--monve-text-subtle)] focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--monve-accent)]"
            />
            <button
              type="submit"
              data-testid="newsletter-submit-btn"
              className="px-6 py-3 squircle-btn bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)] text-sm font-semibold hover:bg-[var(--monve-btn-hover)] transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--monve-accent)]"
            >
              Join the list
            </button>
          </div>
          {status === 'success' && (
            <p
              data-testid="newsletter-feedback"
              role="status"
              className="text-xs text-[var(--monve-accent)] pt-1"
            >
              You're on the list.
            </p>
          )}
          {status === 'error' && (
            <p
              data-testid="newsletter-feedback"
              role="alert"
              className="text-xs pt-1"
              style={{ color: 'var(--monve-danger)' }}
            >
              Enter a valid email address.
            </p>
          )}
        </form>
      </div>
    </section>
  );
}
