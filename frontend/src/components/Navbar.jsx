import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  Heart,
  Menu,
  Moon,
  Package,
  ShieldCheck,
  ShoppingBag,
  Sun,
  User,
  X,
} from 'lucide-react';
import { MonveLogo } from './MonveLogo.jsx';
import { RollingNumber } from './ActionMotion.jsx';

export function Navbar({
  theme,
  onToggleTheme,
  cartCount,
  wishlistCount,
  session,
  onOpenCart,
  onSignOut,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [heartBumpKey, setHeartBumpKey] = useState(0);
  const [bagBumpKey, setBagBumpKey] = useState(0);
  const prevWishlistCountRef = useRef(wishlistCount);
  const prevCartCountRef = useRef(cartCount);
  const { pathname } = useLocation();

  useEffect(() => {
    if (wishlistCount > prevWishlistCountRef.current) {
      setHeartBumpKey((k) => k + 1);
    }
    prevWishlistCountRef.current = wishlistCount;
  }, [wishlistCount]);

  useEffect(() => {
    if (cartCount > prevCartCountRef.current) {
      setBagBumpKey((k) => k + 1);
    }
    prevCartCountRef.current = cartCount;
  }, [cartCount]);

  useEffect(() => {
    const onScroll = () => {
      const next = window.scrollY > 48;
      setIsScrolled((prev) => (prev !== next ? next : prev));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isHome = pathname === '/';
  const isShopAll = pathname === '/shop';
  const isShoes = pathname === '/shop/shoes';
  const isClothes = pathname === '/shop/clothes';
  const isAudio = pathname === '/shop/audio';
  const isGaming = pathname === '/shop/gaming';
  const isWishlist = pathname === '/wishlist';
  const isOrders = pathname.startsWith('/orders');
  const isAccount = pathname === '/account';
  const isAdmin = pathname === '/admin';

  const navLinkClass = (isActive) =>
    `transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--monve-accent)] ${
      isActive
        ? 'text-[var(--monve-text)] font-semibold'
        : 'text-[var(--monve-text-muted)] hover:text-[var(--monve-text)]'
    }`;

  const closeMobile = () => setMobileOpen(false);

  return (
    <header
      className="sticky top-0 z-50 backdrop-blur-sm border-b border-[var(--monve-border)]"
      style={{ backgroundColor: 'var(--monve-nav-bg)' }}
    >
      <div
        className={`max-w-[1440px] mx-auto px-4 sm:px-6 md:px-12 flex items-center justify-between gap-2 sm:gap-4 transition-[height] duration-300 ease-out ${
          isScrolled ? 'h-[60px]' : 'h-[68px] sm:h-[72px]'
        }`}
      >
        <Link
          to="/"
          onClick={closeMobile}
          aria-label="MONVE home"
          className="inline-flex items-center shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--monve-accent)]"
        >
          <MonveLogo
            variant="lockup"
            height={26}
            className="h-[22px] sm:h-[26px] w-auto"
          />
        </Link>

        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-6 xl:gap-7 text-[13px] font-medium"
        >
          <Link to="/" className={navLinkClass(isHome)}>
            Home
          </Link>
          <Link to="/shop" className={navLinkClass(isShopAll)}>
            Shop
          </Link>
          <Link to="/shop/shoes" className={navLinkClass(isShoes)}>
            Footwear
          </Link>
          <Link to="/shop/clothes" className={navLinkClass(isClothes)}>
            Apparel
          </Link>
          <Link to="/shop/audio" className={navLinkClass(isAudio)}>
            Audio
          </Link>
          <Link to="/shop/gaming" className={navLinkClass(isGaming)}>
            Gaming
          </Link>
          {session && (
            <Link to="/orders" className={navLinkClass(isOrders)}>
              Orders
            </Link>
          )}
          {session?.role === 'admin' && (
            <Link to="/admin" className={navLinkClass(isAdmin)}>
              Admin
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Dark / Light Mode Squircle Toggle */}
          <motion.button
            type="button"
            data-testid="theme-toggle-btn"
            whileTap={{ scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 520, damping: 28 }}
            onClick={(event) => onToggleTheme?.(event)}
            aria-label={
              theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'
            }
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="inline-flex items-center justify-center gap-2 px-2.5 sm:px-3 xl:min-w-[78px] py-2 squircle-btn bg-[var(--monve-btn-sec-bg)] border border-[var(--monve-border)] text-[var(--monve-text)] text-xs font-medium hover:border-[var(--monve-border-strong)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <span className="relative w-3.5 h-3.5 shrink-0 flex items-center justify-center" aria-hidden="true">
              <AnimatePresence mode="wait" initial={false}>
                {theme === 'dark' ? (
                  <motion.span
                    key="icon-sun"
                    initial={{ opacity: 0, rotate: -90, scale: 0.65 }}
                    animate={{ opacity: 1, rotate: 0, scale: 1 }}
                    exit={{ opacity: 0, rotate: 90, scale: 0.65 }}
                    transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                    className="flex items-center justify-center"
                  >
                    <Sun className="w-3.5 h-3.5 text-[var(--monve-accent)]" />
                  </motion.span>
                ) : (
                  <motion.span
                    key="icon-moon"
                    initial={{ opacity: 0, rotate: 90, scale: 0.65 }}
                    animate={{ opacity: 1, rotate: 0, scale: 1 }}
                    exit={{ opacity: 0, rotate: -90, scale: 0.65 }}
                    transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                    className="flex items-center justify-center"
                  >
                    <Moon className="w-3.5 h-3.5 text-[var(--monve-accent)]" />
                  </motion.span>
                )}
              </AnimatePresence>
            </span>
            <span className="hidden xl:inline">
              {theme === 'dark' ? 'Light' : 'Dark'}
            </span>
          </motion.button>

          {/* Account / Sign in Link */}
          <Link
            to={session ? '/account' : '/login'}
            data-testid="nav-account-link"
            aria-label={
              session
                ? `Open account for ${session.fullName}`
                : 'Sign in to MONVE'
            }
            title={session ? `Account (${session.fullName})` : 'Sign in'}
            className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 h-9 squircle-btn border text-xs font-medium transition-colors shrink-0 whitespace-nowrap ${
              isAccount || pathname === '/login' || pathname === '/signup'
                ? 'bg-[var(--monve-surface)] border-[var(--monve-accent)] text-[var(--monve-text)]'
                : 'bg-[var(--monve-btn-sec-bg)] border-[var(--monve-border)] text-[var(--monve-text)] hover:border-[var(--monve-border-strong)]'
            }`}
          >
            <User className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden xl:inline">
              {session ? session.fullName.split(' ')[0] : 'Sign in'}
            </span>
          </Link>

          {/* Wishlist Link */}
            <Link
              to={session ? '/wishlist' : '/login'}
              state={session ? undefined : { from: '/wishlist' }}
              data-testid="nav-wishlist-link"
              aria-label={
                session
                  ? `Open wishlist, ${wishlistCount} saved items`
                  : 'Sign in to view wishlist'
              }
              className={`inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-2 squircle-btn border text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                isWishlist
                  ? 'bg-[var(--monve-surface)] border-[var(--monve-accent)] text-[var(--monve-text)]'
                  : 'bg-[var(--monve-btn-sec-bg)] border-[var(--monve-border)] text-[var(--monve-text)] hover:border-[var(--monve-border-strong)]'
              }`}
            >
              <motion.span
                key={`nav-heart-${heartBumpKey}`}
                initial={false}
                animate={heartBumpKey > 0 ? { scale: [1, 1.28, 1] } : { scale: 1 }}
                transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                className="inline-flex items-center justify-center"
                aria-hidden="true"
              >
                <Heart
                  className={`w-3.5 h-3.5 transition-colors duration-200 ${
                    session && wishlistCount > 0
                      ? 'fill-[var(--monve-accent)] text-[var(--monve-accent)]'
                      : ''
                  }`}
                />
              </motion.span>
              {session && wishlistCount > 0 && (
                <span data-testid="nav-wishlist-count" className="tabular-nums">
                  <RollingNumber value={wishlistCount} />
                </span>
              )}
            </Link>

          {isHome ? (
            <>
              {session && cartCount > 0 && (
                <button
                  type="button"
                  onClick={onOpenCart}
                  aria-label={`Open shopping bag, ${cartCount} items`}
                  className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-2 squircle-btn bg-[var(--monve-btn-sec-bg)] border border-[var(--monve-border)] text-[var(--monve-text)] text-xs font-medium hover:border-[var(--monve-border-strong)] transition-colors cursor-pointer"
                >
                  <motion.span
                    key={`bag-icon-home-${bagBumpKey}`}
                    initial={false}
                    animate={
                      bagBumpKey > 0
                        ? { scale: [1, 1.24, 0.94, 1], rotate: [0, -8, 6, 0] }
                        : { scale: 1 }
                    }
                    transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
                    className="inline-flex items-center justify-center shrink-0"
                    aria-hidden="true"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                  </motion.span>
                  <span data-testid="nav-bag-count" className="tabular-nums inline-flex items-center">
                    (<RollingNumber value={cartCount} />)
                  </span>
                </button>
              )}
              <Link
                to={session ? '/shop' : '/login'}
                state={session ? undefined : { from: '/shop' }}
                className="hidden sm:inline-flex items-center px-5 py-2.5 squircle-btn bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)] text-[13px] font-semibold hover:bg-[var(--monve-btn-hover)] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--monve-accent)]"
              >
                Shop now
              </Link>
            </>
          ) : (
            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Open shopping bag, ${cartCount} items`}
              className="inline-flex items-center gap-1.5 sm:gap-2.5 px-2.5 sm:px-4 py-2 squircle-btn bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)] text-[13px] font-semibold hover:bg-[var(--monve-btn-hover)] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--monve-accent)]"
            >
              <motion.span
                key={`bag-icon-shop-${bagBumpKey}`}
                initial={false}
                animate={
                  bagBumpKey > 0
                    ? { scale: [1, 1.24, 0.94, 1], rotate: [0, -8, 6, 0] }
                    : { scale: 1 }
                }
                transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
                className="inline-flex items-center justify-center shrink-0"
                aria-hidden="true"
              >
                <ShoppingBag className="w-4 h-4 shrink-0" />
              </motion.span>
              <span className="hidden sm:inline">Bag</span>
              <span
                data-testid="nav-bag-count"
                className="tabular-nums text-xs font-medium inline-flex items-center"
              >
                (<RollingNumber value={cartCount} />)
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="lg:hidden inline-flex items-center justify-center w-9 h-9 squircle-sm border border-[var(--monve-border)] text-[var(--monve-text)] hover:border-[var(--monve-border-strong)] transition-colors cursor-pointer"
          >
            {mobileOpen ? (
              <X className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Menu className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Sheet */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[var(--monve-border)] bg-[var(--monve-surface)] px-6 py-4 space-y-3">
          <nav className="flex flex-col gap-3 text-sm font-medium">
            <Link to="/" onClick={closeMobile} className={navLinkClass(isHome)}>
              Home
            </Link>
            <Link to="/shop" onClick={closeMobile} className={navLinkClass(isShopAll)}>
              Shop
            </Link>
            <Link to="/shop/shoes" onClick={closeMobile} className={navLinkClass(isShoes)}>
              Footwear
            </Link>
            <Link to="/shop/clothes" onClick={closeMobile} className={navLinkClass(isClothes)}>
              Apparel
            </Link>
            <Link to="/shop/audio" onClick={closeMobile} className={navLinkClass(isAudio)}>
              Audio
            </Link>
            <Link to="/shop/gaming" onClick={closeMobile} className={navLinkClass(isGaming)}>
              Gaming
            </Link>
            {session && (
              <>
                <Link to="/wishlist" onClick={closeMobile} className={`${navLinkClass(isWishlist)} inline-flex items-center gap-2`}>
                  <Heart className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Wishlist ({wishlistCount})</span>
                </Link>
                <Link to="/orders" onClick={closeMobile} className={`${navLinkClass(isOrders)} inline-flex items-center gap-2`}>
                  <Package className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Orders</span>
                </Link>
              </>
            )}
            {session ? (
              <>
                <Link to="/account" onClick={closeMobile} className={`${navLinkClass(isAccount)} inline-flex items-center gap-2`}>
                  <User className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Account ({session.fullName.split(' ')[0]})</span>
                </Link>
                {session.role === 'admin' && (
                  <Link to="/admin" onClick={closeMobile} className={`${navLinkClass(isAdmin)} inline-flex items-center gap-2`}>
                    <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Admin Ops</span>
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => {
                    onSignOut?.();
                    closeMobile();
                  }}
                  className="text-left text-sm text-[var(--monve-text-muted)] hover:text-[var(--monve-danger)] cursor-pointer"
                >
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={closeMobile} className={`${navLinkClass(pathname === '/login')} inline-flex items-center gap-2`}>
                  <User className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Sign in</span>
                </Link>
                <Link to="/signup" onClick={closeMobile} className="text-sm text-[var(--monve-text-muted)] hover:text-[var(--monve-text)]">
                  Create account
                </Link>
              </>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
