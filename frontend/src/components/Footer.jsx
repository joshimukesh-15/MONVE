import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowUp, X } from 'lucide-react';
import { MonveLogo } from './MonveLogo.jsx';

// TODO: Replace draft policy summaries with counsel-reviewed legal copy before launch.
const LEGAL_DOCUMENTS = {
  privacy: {
    title: 'Privacy Policy',
    updated: 'Draft placeholder',
    sections: [
      {
        heading: 'Information collected',
        body: 'When you create an account, save a wishlist, or place an order, MONVE stores the contact details, shipping addresses, and order records required to run your storefront session.',
      },
      {
        heading: 'Session cookies and storage',
        body: 'Authentication uses HTTP-only cookies when connected to the API server, with local browser storage used only for preferences such as theme, grid density, and offline demo fallback.',
      },
      {
        heading: 'Data use and retention',
        body: 'Order records and stock alerts are used strictly to process purchases and send requested restock notices. Confirm final retention periods and contact email before live deployment.',
      },
    ],
  },
  terms: {
    title: 'Terms & Conditions',
    updated: 'Draft placeholder',
    sections: [
      {
        heading: 'Storefront scope',
        body: 'MONVE displays footwear, apparel, audio hardware, and gaming products. Orders placed in this environment use test-mode checkout and do not capture real payment charges.',
      },
      {
        heading: 'Pricing and availability',
        body: 'Final order totals, coupon eligibility, and variant stock are verified server-side at checkout. Items may become unavailable if stock reaches zero before confirmation.',
      },
      {
        heading: 'Cancellations and returns',
        body: 'Unshipped orders may be cancelled from your Orders page, and delivered orders may request a return. Confirm exact return windows, warranty terms, and governing law before launch.',
      },
    ],
  },
};

export function Footer({ onNavigate }) {
  const [activePolicy, setActivePolicy] = useState(null);
  const lastTriggerRef = useRef(null);
  const closeButtonRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();

  const linkClass =
    'text-sm text-[var(--monve-text-muted)] hover:text-[var(--monve-text)] transition-colors text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--monve-accent)]';

  const handleNav = (page, category) => {
    if (onNavigate) {
      onNavigate(page, category);
    }
  };

  const scrollToFaq = () => {
    const el = document.getElementById('faq');
    if (el) {
      el.scrollIntoView({
        behavior: shouldReduceMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    }
  };

  const openPolicy = (key, event) => {
    lastTriggerRef.current = event.currentTarget;
    setActivePolicy(key);
  };

  const closePolicy = () => {
    setActivePolicy(null);
    const trigger = lastTriggerRef.current;
    if (trigger && typeof trigger.focus === 'function') {
      window.requestAnimationFrame(() => trigger.focus());
    }
  };

  useEffect(() => {
    if (!activePolicy) return undefined;

    closeButtonRef.current?.focus();
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        closePolicy();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activePolicy]);

  const currentDoc = activePolicy ? LEGAL_DOCUMENTS[activePolicy] : null;

  return (
    <>
      <footer className="bg-[var(--monve-bg)] text-[var(--monve-text)] border-t border-[var(--monve-border)] transition-colors duration-200">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-12 py-16 md:py-24 space-y-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            {/* Brand Summary */}
            <div className="lg:col-span-5 space-y-4">
              <MonveLogo variant="lockup" height={34} />

              <p className="text-sm text-[var(--monve-text-muted)] leading-relaxed max-w-[36ch]">
                Footwear, apparel, audio and gaming.
              </p>
              <p className="text-xs text-[var(--monve-text-subtle)]">
                Tokyo, Copenhagen, San Francisco
              </p>
            </div>

            {/* Three Sentence-Case Link Columns */}
            <div className="lg:col-span-5 grid grid-cols-2 sm:grid-cols-3 gap-10">
              <div className="space-y-4">
                <h2 className="text-sm font-semibold text-[var(--monve-text)]">
                  Shop
                </h2>
                <ul className="space-y-2.5">
                  <li>
                    <button
                      type="button"
                      onClick={() => handleNav('shop', 'all')}
                      className={linkClass}
                    >
                      Shop all
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => handleNav('shop', 'shoes')}
                      className={linkClass}
                    >
                      Footwear
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => handleNav('shop', 'clothes')}
                      className={linkClass}
                    >
                      Apparel
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => handleNav('shop', 'audio')}
                      className={linkClass}
                    >
                      Audio
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => handleNav('shop', 'gaming')}
                      className={linkClass}
                    >
                      Gaming
                    </button>
                  </li>
                </ul>
              </div>

              <div className="space-y-4">
                <h2 className="text-sm font-semibold text-[var(--monve-text)]">
                  House
                </h2>
                <ul className="space-y-2.5">
                  <li>
                    <button
                      type="button"
                      onClick={() => handleNav('home')}
                      className={linkClass}
                    >
                      Home
                    </button>
                  </li>
                  <li>
                    {/* TODO: link to Contact page or email address once confirmed */}
                    <a
                      href="#contact"
                      onClick={(e) => e.preventDefault()}
                      className={linkClass}
                    >
                      Contact
                    </a>
                  </li>
                </ul>
              </div>

              <div className="space-y-4">
                <h2 className="text-sm font-semibold text-[var(--monve-text)]">
                  Help
                </h2>
                <ul className="space-y-2.5">
                  <li>
                    <button
                      type="button"
                      data-testid="footer-faq-link"
                      onClick={scrollToFaq}
                      className={linkClass}
                    >
                      FAQ
                    </button>
                  </li>
                  <li>
                    {/* TODO: confirm real shipping policy page */}
                    <a
                      href="#shipping"
                      onClick={(e) => e.preventDefault()}
                      className={linkClass}
                    >
                      Shipping
                    </a>
                  </li>
                  <li>
                    {/* TODO: confirm real returns policy page */}
                    <a
                      href="#returns"
                      onClick={(e) => e.preventDefault()}
                      className={linkClass}
                    >
                      Returns
                    </a>
                  </li>
                  <li>
                    {/* TODO: add real care guide page */}
                    <a
                      href="#care-guide"
                      onClick={(e) => e.preventDefault()}
                      className={linkClass}
                    >
                      Care guide
                    </a>
                  </li>
                </ul>
              </div>
            </div>

            {/* Back to Top */}
            <div className="lg:col-span-2 lg:flex lg:justify-end">
              <button
                type="button"
                onClick={() =>
                  window.scrollTo({
                    top: 0,
                    behavior: shouldReduceMotion ? 'auto' : 'smooth',
                  })
                }
                className="inline-flex items-center gap-1.5 text-sm text-[var(--monve-text-muted)] hover:text-[var(--monve-text)] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--monve-accent)]"
              >
                <span>Back to top</span>
                <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Bottom Hairline Bar */}
          <div className="pt-8 border-t border-[var(--monve-border)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[var(--monve-text-subtle)]">
            <p>© 2026 MONVE House</p>
            <div className="flex flex-wrap items-center gap-6">
              <button
                type="button"
                data-testid="footer-privacy-link"
                onClick={(e) => openPolicy('privacy', e)}
                className="hover:text-[var(--monve-text)] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--monve-accent)]"
              >
                Privacy Policy
              </button>
              <button
                type="button"
                data-testid="footer-terms-link"
                onClick={(e) => openPolicy('terms', e)}
                className="hover:text-[var(--monve-text)] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--monve-accent)]"
              >
                Terms &amp; Conditions
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Landing-only Policy & Terms Dialog */}
      <AnimatePresence>
        {currentDoc && (
          <motion.div
            key="legal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
            style={{ backgroundColor: 'var(--monve-overlay)' }}
            onClick={(e) => {
              if (e.target === e.currentTarget) closePolicy();
            }}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="legal-dialog-title"
              data-testid={`legal-modal-${activePolicy}`}
              initial={
                shouldReduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.97, y: 12 }
              }
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={
                shouldReduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.98, y: 8 }
              }
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="w-full max-w-xl max-h-[85vh] overflow-y-auto squircle-card bg-[var(--monve-surface-elevated)] border border-[var(--monve-border-strong)] p-6 sm:p-8 space-y-6"
            >
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-[var(--monve-border)]">
                <div className="space-y-1">
                  <h2
                    id="legal-dialog-title"
                    className="font-serif-display text-3xl font-semibold text-[var(--monve-text)]"
                  >
                    {currentDoc.title}
                  </h2>
                  <p className="text-xs text-[var(--monve-text-subtle)]">
                    {currentDoc.updated} — confirm final terms before launch.
                  </p>
                </div>
                <button
                  ref={closeButtonRef}
                  type="button"
                  data-testid="legal-modal-close"
                  onClick={closePolicy}
                  aria-label={`Close ${currentDoc.title}`}
                  className="w-9 h-9 squircle-sm border border-[var(--monve-border)] flex items-center justify-center text-[var(--monve-text)] hover:border-[var(--monve-accent)] transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <div className="space-y-5">
                {currentDoc.sections.map((section) => (
                  <div key={section.heading} className="space-y-1.5">
                    <h3 className="text-sm font-semibold text-[var(--monve-text)]">
                      {section.heading}
                    </h3>
                    <p className="text-sm text-[var(--monve-text-muted)] leading-relaxed">
                      {section.body}
                    </p>
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
