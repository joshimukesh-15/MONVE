import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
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
  const { pathname } = useLocation();

  const isLanding = pathname === '/';
  const isShopAll = pathname === '/shop';
  const isShoes = pathname === '/shop/shoes';
  const isClothes = pathname === '/shop/clothes';
  const isAudio = pathname === '/shop/audio';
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
      className="sticky top-0 z-50 backdrop-blur-xl border-b border-[var(--monve-border)] transition-colors duration-200"
      style={{ backgroundColor: 'var(--monve-nav-bg)' }}
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-12 h-[68px] sm:h-[72px] flex items-center justify-between gap-2 sm:gap-4">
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
          className="hidden lg:flex items-center gap-7 text-[13px] font-medium"
        >
          <Link to="/" className={navLinkClass(isLanding)}>
            Landing
          </Link>
          <Link to="/shop" className={navLinkClass(isShopAll)}>
            Main Shop
          </Link>
          <Link to="/shop/shoes" className={navLinkClass(isShoes)}>
            Shoes
          </Link>
          <Link to="/shop/clothes" className={navLinkClass(isClothes)}>
            Clothes
          </Link>
          <Link to="/shop/audio" className={navLinkClass(isAudio)}>
            Audio
          </Link>
          <Link to="/orders" className={navLinkClass(isOrders)}>
            Orders
          </Link>
          {session?.role === 'admin' && (
            <Link to="/admin" className={navLinkClass(isAdmin)}>
              Admin
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Dark / Light Mode Squircle Toggle */}
          <button
            type="button"
            data-testid="theme-toggle-btn"
            onClick={onToggleTheme}
            aria-label={
              theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'
            }
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="inline-flex items-center gap-2 px-2.5 sm:px-3 py-2 squircle-btn bg-[var(--monve-btn-sec-bg)] border border-[var(--monve-border)] text-[var(--monve-text)] text-xs font-medium hover:border-[var(--monve-border-strong)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {theme === 'dark' ? (
              <Sun className="w-3.5 h-3.5 text-[var(--monve-accent)]" aria-hidden="true" />
            ) : (
              <Moon className="w-3.5 h-3.5 text-[var(--monve-accent)]" aria-hidden="true" />
            )}
            <span className="hidden xl:inline">
              {theme === 'dark' ? 'Light' : 'Dark'}
            </span>
          </button>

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
            to="/wishlist"
            data-testid="nav-wishlist-link"
            aria-label={`Open wishlist, ${wishlistCount} saved items`}
            className={`inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-2 squircle-btn border text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              isWishlist
                ? 'bg-[var(--monve-surface)] border-[var(--monve-accent)] text-[var(--monve-text)]'
                : 'bg-[var(--monve-btn-sec-bg)] border-[var(--monve-border)] text-[var(--monve-text)] hover:border-[var(--monve-border-strong)]'
            }`}
          >
            <Heart
              className={`w-3.5 h-3.5 ${
                wishlistCount > 0 ? 'fill-[var(--monve-accent)] text-[var(--monve-accent)]' : ''
              }`}
              aria-hidden="true"
            />
            {wishlistCount > 0 && (
              <span data-testid="nav-wishlist-count" className="tabular-nums">
                {wishlistCount}
              </span>
            )}
          </Link>

          {isLanding ? (
            <>
              {cartCount > 0 && (
                <button
                  type="button"
                  onClick={onOpenCart}
                  aria-label={`Open shopping bag, ${cartCount} items`}
                  className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-2 squircle-btn bg-[var(--monve-btn-sec-bg)] border border-[var(--monve-border)] text-[var(--monve-text)] text-xs font-medium hover:border-[var(--monve-border-strong)] transition-colors cursor-pointer"
                >
                  <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                  <span data-testid="nav-bag-count" className="tabular-nums">
                    ({cartCount})
                  </span>
                </button>
              )}
              <Link
                to="/shop"
                className="hidden sm:inline-flex items-center px-5 py-2.5 squircle-btn bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)] text-[13px] font-semibold hover:bg-[var(--monve-btn-hover)] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--monve-accent)]"
              >
                Open shop
              </Link>
            </>
          ) : (
            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Open shopping bag, ${cartCount} items`}
              className="inline-flex items-center gap-1.5 sm:gap-2.5 px-2.5 sm:px-4 py-2 squircle-btn bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)] text-[13px] font-semibold hover:bg-[var(--monve-btn-hover)] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--monve-accent)]"
            >
              <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Bag</span>
              <span
                data-testid="nav-bag-count"
                className="tabular-nums text-xs font-medium"
              >
                ({cartCount})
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
            <Link to="/" onClick={closeMobile} className={navLinkClass(isLanding)}>
              Landing
            </Link>
            <Link to="/shop" onClick={closeMobile} className={navLinkClass(isShopAll)}>
              Main Shop
            </Link>
            <Link to="/shop/shoes" onClick={closeMobile} className={navLinkClass(isShoes)}>
              Shoes
            </Link>
            <Link to="/shop/clothes" onClick={closeMobile} className={navLinkClass(isClothes)}>
              Clothes
            </Link>
            <Link to="/shop/audio" onClick={closeMobile} className={navLinkClass(isAudio)}>
              Audio
            </Link>
            <Link to="/wishlist" onClick={closeMobile} className={`${navLinkClass(isWishlist)} inline-flex items-center gap-2`}>
              <Heart className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Wishlist ({wishlistCount})</span>
            </Link>
            <Link to="/orders" onClick={closeMobile} className={`${navLinkClass(isOrders)} inline-flex items-center gap-2`}>
              <Package className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Orders &amp; Tracking</span>
            </Link>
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
