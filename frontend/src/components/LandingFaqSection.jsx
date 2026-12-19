import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Plus } from 'lucide-react';

// TODO: Confirm final shipping, return, payment, and warranty policies before launch.
const FAQ_ITEMS = [
  {
    id: 'departments',
    question: 'What does MONVE sell?',
    answer:
      'MONVE carries four lines in one storefront: footwear, tailored apparel, studio audio hardware, and gaming consoles with pro controllers and NVMe storage expansion.',
  },
  {
    id: 'account',
    question: 'Do I need an account to browse the shop and place an order?',
    answer:
      'Anyone can preview the homepage and runway showcase. Signing in is required to open the shop, save a wishlist, track orders, and check out.',
  },
  {
    id: 'shipping',
    question: 'How are shipping fees and delivery dates calculated?',
    answer:
      'Enter your postal code on any product page or in checkout to see an estimated delivery window. Exact shipping fees and free-shipping thresholds are still being finalized before launch.',
  },
  {
    id: 'returns',
    question: 'Can I cancel an order or request a return?',
    answer:
      'Orders in Placed or Packed status can be cancelled from your Orders page. Delivered orders can submit a return request. Final return window and refund rules will be confirmed prior to live launch.',
  },
  {
    id: 'payments',
    question: 'How do payments work right now?',
    answer:
      'Checkout currently runs in test mode with server-verified totals and order confirmation flows so you can explore the full experience without a real charge.',
  },
];

export function LandingFaqSection() {
  const [openId, setOpenId] = useState(FAQ_ITEMS[0].id);
  const shouldReduceMotion = useReducedMotion();

  const toggleItem = (id) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="bg-[var(--monve-bg)] text-[var(--monve-text)] py-24 lg:py-32 border-t border-[var(--monve-border)]"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          <div className="lg:col-span-4 space-y-3">
            <h2
              id="faq-heading"
              className="font-serif-display font-semibold tracking-[-0.02em] leading-[1.06] text-[var(--monve-text)]"
              style={{ fontSize: 'clamp(2rem, 3.2vw, 2.9rem)' }}
            >
              Frequently asked questions
            </h2>
            <p className="text-sm text-[var(--monve-text-muted)] leading-relaxed max-w-[36ch]">
              Common details about accounts, sizing, delivery estimates, and
              order support.
            </p>
          </div>

          <div className="lg:col-span-8 divide-y divide-[var(--monve-border)] border-y border-[var(--monve-border)]">
            {FAQ_ITEMS.map((item) => {
              const isOpen = openId === item.id;
              const panelId = `faq-panel-${item.id}`;
              const triggerId = `faq-trigger-${item.id}`;

              return (
                <div key={item.id}>
                  <button
                    id={triggerId}
                    type="button"
                    data-testid={`faq-toggle-${item.id}`}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggleItem(item.id)}
                    className="w-full py-6 flex items-center justify-between gap-6 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--monve-accent)] group"
                  >
                    <span className="font-display text-base sm:text-[17px] font-medium text-[var(--monve-text)] group-hover:opacity-75 transition-opacity">
                      {item.question}
                    </span>
                    <motion.span
                      aria-hidden="true"
                      animate={{ rotate: isOpen ? 45 : 0 }}
                      transition={
                        shouldReduceMotion
                          ? { duration: 0 }
                          : { duration: 0.22, ease: [0.22, 1, 0.36, 1] }
                      }
                      className="shrink-0 text-[var(--monve-text-muted)]"
                    >
                      <Plus className="w-4 h-4" />
                    </motion.span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={panelId}
                        role="region"
                        aria-labelledby={triggerId}
                        data-testid={`faq-panel-${item.id}`}
                        initial={
                          shouldReduceMotion
                            ? { opacity: 0 }
                            : { opacity: 0, height: 0 }
                        }
                        animate={
                          shouldReduceMotion
                            ? { opacity: 1 }
                            : { opacity: 1, height: 'auto' }
                        }
                        exit={
                          shouldReduceMotion
                            ? { opacity: 0 }
                            : { opacity: 0, height: 0 }
                        }
                        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <p className="pb-6 pr-8 text-sm text-[var(--monve-text-muted)] leading-[1.7] max-w-[66ch]">
                          {item.answer}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
