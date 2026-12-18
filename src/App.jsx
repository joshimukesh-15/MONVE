import { useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { CartDrawer } from './components/CartDrawer.jsx';
import { Footer } from './components/Footer.jsx';
import { LandingPage } from './components/LandingPage.jsx';
import { Navbar } from './components/Navbar.jsx';
import { ProductModal } from './components/ProductModal.jsx';
import { ShopPage } from './components/ShopPage.jsx';
import {
  addToCart,
  calculateCartTotals,
  removeFromCart,
  updateCartQuantity,
} from './utils/cart.js';

const CART_STORAGE_KEY = 'monve_multi_bag_v1';
const THEME_STORAGE_KEY = 'monve_theme_v1';

function loadInitialCart() {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadInitialTheme() {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') {
      return saved;
    }
  } catch {
    // Ignore restricted storage access
  }
  return 'dark';
}

export default function App() {
  const [theme, setTheme] = useState(loadInitialTheme);
  const [activePage, setActivePage] = useState('landing');
  const [activeCategory, setActiveCategory] = useState('all');
  const [cartItems, setCartItems] = useState(loadInitialCart);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [modalEntry, setModalEntry] = useState(null);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage quota errors
    }
  }, [theme]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage quota errors in restricted environments.
    }
  }, [cartItems]);

  const totals = calculateCartTotals(cartItems);

  const navigateTo = (page, category = 'all') => {
    setActivePage(page);
    if (page === 'shop') {
      setActiveCategory(category);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleAddToCart = (product, quantity = 1, size = '') => {
    setCartItems((prev) => addToCart(prev, product, quantity, size));
  };

  const handleModalAdd = (product, quantity = 1, size = '') => {
    setCartItems((prev) => addToCart(prev, product, quantity, size));
    setIsCartOpen(true);
  };

  return (
    <MotionConfig
      reducedMotion="user"
      transition={{ duration: 0.55, ease: [0, 0.71, 0.2, 1.01] }}
    >
      <div className="min-h-screen flex flex-col bg-[var(--monve-bg)] text-[var(--monve-text)] transition-colors duration-200">
        <Navbar
          theme={theme}
          onToggleTheme={toggleTheme}
          activePage={activePage}
          activeCategory={activeCategory}
          cartCount={totals.itemCount}
          onNavigate={navigateTo}
          onOpenCart={() => setIsCartOpen(true)}
        />

        <main className="flex-1">
          {activePage === 'landing' ? (
            <LandingPage
              onEnterShop={(category = 'all') => navigateTo('shop', category)}
              onInspectProduct={(product) =>
                setModalEntry({ product, showcaseOnly: true })
              }
            />
          ) : (
            <ShopPage
              activeCategory={activeCategory}
              onSelectCategory={setActiveCategory}
              onSelectProduct={(product) =>
                setModalEntry({ product, showcaseOnly: false })
              }
              onQuickAdd={handleAddToCart}
            />
          )}
        </main>

        <Footer onNavigate={navigateTo} />

        <ProductModal
          product={modalEntry?.product || null}
          showcaseOnly={Boolean(modalEntry?.showcaseOnly)}
          onSwitchProduct={(nextProduct) =>
            setModalEntry((prev) =>
              prev ? { ...prev, product: nextProduct } : null
            )
          }
          onEnterShop={(category = 'all') => {
            setModalEntry(null);
            navigateTo('shop', category);
          }}
          onClose={() => setModalEntry(null)}
          onAddToCart={handleModalAdd}
        />

        <CartDrawer
          isOpen={isCartOpen}
          items={cartItems}
          onClose={() => setIsCartOpen(false)}
          onUpdateQuantity={(key, delta) =>
            setCartItems((prev) => updateCartQuantity(prev, key, delta))
          }
          onRemoveItem={(key) =>
            setCartItems((prev) => removeFromCart(prev, key))
          }
          onClearCart={() => setCartItems([])}
          onBrowseShop={() => navigateTo('shop', 'all')}
        />
      </div>
    </MotionConfig>
  );
}
