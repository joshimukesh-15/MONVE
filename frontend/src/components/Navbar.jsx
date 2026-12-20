import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  Heart,
  Menu,
  Moon,
  Package,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sun,
  User,
  X,
} from 'lucide-react';
import { MonveLogo } from './MonveLogo.jsx';
import { RollingNumber } from './ActionMotion.jsx';
import { SearchOverlay } from './SearchOverlay.jsx';

export function Navbar({
  theme,
  onToggleTheme,
  cartCount,
  wishlistCount,
  session,
  products = [],
  onOpenCart,
  onSignOut,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [heartBumpKey, setHeartBumpKey] = useState(0);
  const [bagBumpKey, setBagBumpKey] = useState(0);
  const prevWishlistCountRef = useRef(wishlistCount);
  const prevCartCountRef = useRef(cartCount);
  const searchTriggerRef = useRef(null);
  const headerRef = useRef(null);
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
      const next = window.scrollY > 24;
      setIsScrolled((prev) => (prev !== next ? next : prev));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close overlays when navigating between routes
  useEffect(() => {
    setMobileOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  // Global keyboard shortcut: "/" or Cmd/Ctrl+K opens search from anywhere
  useEffect(() => {
    const onKeyDown = (event) => {
      const target = event.target;
      const isTyping =
        target instanceof HTMLElement &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setMobileOpen(false);
        setSearchOpen((prev) => !prev);
      } else if (!isTyping && event.key === '/' && !searchOpen) {
        event.preventDefault();
        setMobileOpen(false);
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [searchOpen]);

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

  const navItems = [
    { to: '/', label: 'Home', active: isHome },
    { to: '/shop', label: 'Shop', active: isShopAll },
    { to: '/shop/shoes', label: 'Footwear', active: isShoes },
    { to: '/shop/clothes', label: 'Apparel', active: isClothes },
    { to: '/shop/audio', label: 'Audio', active: isAudio },
    { to: '/shop/gaming', label: 'Gaming', active: isGaming },
    ...(session ? [{ to: '/orders', label: 'Orders', active: isOrders }] : []),
    ...(session?.role === 'admin'
      ? [{ to: '/admin', label: 'Admin', active: isAdmin }]
      : []),
  ];

  const desktopLinkClass = (isActive) =>
    `relative py-1.5 text-[13px] font-normal tracking-[0.01em] whitespace-nowrap shrink-0 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--monve-accent)] ${
      isActive
        ? 'text-[var(--monve-text)]'
        : 'text-[var(--monve-text-muted)] hover:text-[var(--monve-text)]'
    }`;

  const mobileLinkClass = (isActive) =>
    `py-1 text-sm font-normal transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--monve-accent)] ${
      isActive
        ? 'text-[var(--monve-text)]'
        : 'text-[var(--monve-text-muted)] hover:text-[var(--monve-text)]'
    }`;

  const utilityBtnClass = (isActive = false) =>
    `relative inline-flex items-center justify-center gap-1 h-9 min-w-9 px-2 rounded-full transition-colors duration-200 cursor-pointer shrink-0 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--monve-accent)] ${
      isActive
        ? 'text-[var(--monve-text)]'
        : 'text-[var(--monve-text-muted)] hover:text-[var(--monve-text)] hover:bg-[var(--monve-text)]/[0.06]'
    }`;

  const closeMobile = () => setMobileOpen(false);
  const showHairline = !isHome || isScrolled || mobileOpen || searchOpen;

  return (
    <>
    <header
      ref={headerRef}
      className={`sticky top-0 z-50 backdrop-blur-md border-b transition-colors duration-300 ${
        showHairline ? 'border-[var(--monve-border)]' : 'border-transparent'
      }`}
      style={{ backgroundColor: 'var(--monve-nav-bg)' }}
    >
      <div className="max-w-[1440px] mx-auto h-[60px] px-4 sm:px-6 md:px-10 lg:px-12 grid grid-cols-[1fr_auto] lg:grid-cols-[1fr_auto_1fr] items-center gap-4">
        {/* Left: Quiet house lockup */}
        <div className="flex items-center justify-start min-w-0">
          <Link
            to="/"
            onClick={closeMobile}
            aria-label="MONVE home"
            className="inline-flex items-center shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--monve-accent)]"
          >
            <MonveLogo
              variant="lockup"
              height={22}
              className="h-[20px] sm:h-[22px] w-auto"
            />
          </Link>
        </div>

        {/* Center: Unhurried links with a single 1px sliding underline */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center justify-center gap-5 xl:gap-8"
        >
          {navItems.map((item) => (
            <Link key={item.to} to={item.to} className={desktopLinkClass(item.active)}>
              {item.label}
              {item.active && (
                <motion.span
                  layoutId="monve-nav-underline"
                  transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                  aria-hidden="true"
                  className="absolute left-0 right-0 -bottom-[1px] h-[1px] bg-[var(--monve-text)]"
                />
              )}
            </Link>
          ))}
        </nav>

        {/* Right: Borderless hairline utilities — no pills, no redundant CTA */}
        <div className="flex items-center justify-end gap-0.5 sm:gap-1 shrink-0">
          {/* Search trigger */}
          <button
            ref={searchTriggerRef}
            type="button"
            data-testid="nav-search-toggle"
            aria-label={searchOpen ? 'Close search' : 'Search products'}
            aria-expanded={searchOpen}
            title="Search (/ or Ctrl+K)"
            onClick={() => {
              setMobileOpen(false);
              setSearchOpen((prev) => !prev);
            }}
            className={utilityBtnClass(searchOpen)}
          >
            {searchOpen ? (
              <X className="w-[16px] h-[16px] stroke-[1.6]" aria-hidden="true" />
            ) : (
              <Search className="w-[16px] h-[16px] stroke-[1.6]" aria-hidden="true" />
            )}
          </button>

          {/* Theme toggle */}
          <motion.button
            type="button"
            data-testid="theme-toggle-btn"
            whileTap={{ scale: 0.92 }}
            transition={{ type: 'spring', stiffness: 520, damping: 28 }}
            onClick={(event) => onToggleTheme?.(event)}
            aria-label={
              theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'
            }
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
            className={utilityBtnClass(false)}
          >
            <span className="relative w-4 h-4 shrink-0 flex items-center justify-center" aria-hidden="true">
              <AnimatePresence mode="wait" initial={false}>
                {theme === 'dark' ? (
                  <motion.span
                    key="icon-sun"
                    initial={{ opacity: 0, rotate: -60, scale: 0.7 }}
                    animate={{ opacity: 1, rotate: 0, scale: 1 }}
                    exit={{ opacity: 0, rotate: 60, scale: 0.7 }}
                    transition={{ type: 'spring', stiffness: 360, damping: 26 }}
                    className="flex items-center justify-center"
                  >
                    <Sun className="w-[16px] h-[16px] stroke-[1.6]" />
                  </motion.span>
                ) : (
                  <motion.span
                    key="icon-moon"
                    initial={{ opacity: 0, rotate: 60, scale: 0.7 }}
                    animate={{ opacity: 1, rotate: 0, scale: 1 }}
                    exit={{ opacity: 0, rotate: -60, scale: 0.7 }}
                    transition={{ type: 'spring', stiffness: 360, damping: 26 }}
                    className="flex items-center justify-center"
                  >
                    <Moon className="w-[16px] h-[16px] stroke-[1.6]" />
                  </motion.span>
                )}
              </AnimatePresence>
            </span>
          </motion.button>

          {/* Account / Sign in */}
          <Link
            to={session ? '/account' : '/login'}
            data-testid="nav-account-link"
            aria-label={
              session
                ? `Open account for ${session.fullName}`
                : 'Sign in to MONVE'
            }
            title={session ? session.fullName : 'Sign in'}
            className={`hidden sm:inline-flex ${utilityBtnClass(
              isAccount || pathname === '/login' || pathname === '/signup'
            )}`}
          >
            <User className="w-[16px] h-[16px] stroke-[1.6]" aria-hidden="true" />
            {session && (
              <span className="hidden xl:inline text-[12px] font-normal tracking-[0.01em] pl-0.5">
                {session.fullName.split(' ')[0]}
              </span>
            )}
          </Link>

          {/* Wishlist */}
          <Link
            to={session ? '/wishlist' : '/login'}
            state={session ? undefined : { from: '/wishlist' }}
            data-testid="nav-wishlist-link"
            aria-label={
              session
                ? `Open wishlist, ${wishlistCount} saved items`
                : 'Sign in to view wishlist'
            }
            title="Wishlist"
            className={utilityBtnClass(isWishlist)}
          >
            <motion.span
              key={`nav-heart-${heartBumpKey}`}
              initial={false}
              animate={heartBumpKey > 0 ? { scale: [1, 1.24, 1] } : { scale: 1 }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              className="inline-flex items-center justify-center"
              aria-hidden="true"
            >
              <Heart
                className={`w-[16px] h-[16px] stroke-[1.6] transition-colors duration-200 ${
                  session && wishlistCount > 0
                    ? 'fill-[var(--monve-text)] text-[var(--monve-text)]'
                    : ''
                }`}
              />
            </motion.span>
            {session && wishlistCount > 0 && (
              <span
                data-testid="nav-wishlist-count"
                className="tabular-nums text-[11px] font-medium text-[var(--monve-text)] leading-none"
              >
                <RollingNumber value={wishlistCount} />
              </span>
            )}
          </Link>

          {/* Bag */}
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Open shopping bag, ${session ? cartCount : 0} items`}
            title="Bag"
            className={utilityBtnClass(false)}
          >
            <motion.span
              key={`bag-icon-${bagBumpKey}`}
              initial={false}
              animate={
                bagBumpKey > 0
                  ? { scale: [1, 1.22, 0.94, 1], rotate: [0, -8, 6, 0] }
                  : { scale: 1 }
              }
              transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
              className="inline-flex items-center justify-center shrink-0"
              aria-hidden="true"
            >
              <ShoppingBag className="w-[16px] h-[16px] stroke-[1.6]" />
            </motion.span>
            {session && cartCount > 0 && (
              <span
                data-testid="nav-bag-count"
                className="tabular-nums text-[11px] font-medium text-[var(--monve-text)] leading-none"
              >
                <RollingNumber value={cartCount} />
              </span>
            )}
          </button>

          {/* Mobile menu toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className={`lg:hidden ${utilityBtnClass(mobileOpen)}`}
          >
            {mobileOpen ? (
              <X className="w-[18px] h-[18px] stroke-[1.6]" aria-hidden="true" />
            ) : (
              <Menu className="w-[18px] h-[18px] stroke-[1.6]" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Sheet */}
      <AnimatePresence initial={false}>
        {mobileOpen && (
          <motion.div
            key="mobile-nav-sheet"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="lg:hidden overflow-hidden border-t border-[var(--monve-border)] bg-[var(--monve-surface)]"
          >
            <nav className="flex flex-col gap-2.5 px-6 py-5">
              {navItems.slice(0, 6).map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={closeMobile}
                  className={mobileLinkClass(item.active)}
                >
                  {item.label}
                </Link>
              ))}
              <div className="my-1 border-t border-[var(--monve-border)]" />
              {session ? (
                <>
                  <Link
                    to="/wishlist"
                    onClick={closeMobile}
                    className={`${mobileLinkClass(isWishlist)} inline-flex items-center gap-2`}
                  >
                    <Heart className="w-3.5 h-3.5 stroke-[1.6]" aria-hidden="true" />
                    <span>Wishlist{wishlistCount > 0 ? ` (${wishlistCount})` : ''}</span>
                  </Link>
                  <Link
                    to="/orders"
                    onClick={closeMobile}
                    className={`${mobileLinkClass(isOrders)} inline-flex items-center gap-2`}
                  >
                    <Package className="w-3.5 h-3.5 stroke-[1.6]" aria-hidden="true" />
                    <span>Orders</span>
                  </Link>
                  <Link
                    to="/account"
                    onClick={closeMobile}
                    className={`${mobileLinkClass(isAccount)} inline-flex items-center gap-2`}
                  >
                    <User className="w-3.5 h-3.5 stroke-[1.6]" aria-hidden="true" />
                    <span>Account ({session.fullName.split(' ')[0]})</span>
                  </Link>
                  {session.role === 'admin' && (
                    <Link
                      to="/admin"
                      onClick={closeMobile}
                      className={`${mobileLinkClass(isAdmin)} inline-flex items-center gap-2`}
                    >
                      <ShieldCheck className="w-3.5 h-3.5 stroke-[1.6]" aria-hidden="true" />
                      <span>Admin Ops</span>
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      onSignOut?.();
                      closeMobile();
                    }}
                    className="pt-1 text-left text-sm text-[var(--monve-text-muted)] hover:text-[var(--monve-danger)] cursor-pointer"
                  >
                    Sign out
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={closeMobile}
                    className={`${mobileLinkClass(pathname === '/login')} inline-flex items-center gap-2`}
                  >
                    <User className="w-3.5 h-3.5 stroke-[1.6]" aria-hidden="true" />
                    <span>Sign in</span>
                  </Link>
                  <Link
                    to="/signup"
                    onClick={closeMobile}
                    className="py-1 text-sm text-[var(--monve-text-muted)] hover:text-[var(--monve-text)]"
                  >
                    Create account
                  </Link>
                </>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>

    <SearchOverlay
      isOpen={searchOpen}
      onClose={() => setSearchOpen(false)}
      products={products}
      triggerRef={searchTriggerRef}
      headerRef={headerRef}
    />
    </>
  );
}
