import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
} from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { AnnouncementBar } from './components/AnnouncementBar.jsx';
import { CartDrawer } from './components/CartDrawer.jsx';
import { ErrorBoundary } from './components/ErrorBoundary.jsx';
import { Footer } from './components/Footer.jsx';
import { LandingPage } from './components/LandingPage.jsx';
import { Navbar } from './components/Navbar.jsx';
import { NewsletterBlock } from './components/NewsletterBlock.jsx';
import { ProductModal } from './components/ProductModal.jsx';
import { ShopPage } from './components/ShopPage.jsx';
import { ToastHost } from './components/ToastHost.jsx';
import { CATALOG_PRODUCTS } from './data/catalog.js';
import {
  addToCart,
  removeFromCart,
  updateCartQuantity,
} from './utils/cart.js';
import {
  advanceOrderStatus,
  applyInventoryOverrides,
  calculateDiscountedTotals,
  cancelOrderRecord,
  getAvailableStock,
  pushRecentlyViewed,
  requestReturnRecord,
  SEED_ADDRESSES,
  SEED_ORDERS,
  setOrderStatus,
  toggleWishlistItem,
  updateInventoryOverride,
} from './utils/commerce.js';

import {
  SEED_USERS,
  toPublicSession,
} from './utils/auth.js';
import { ApiHttpError, generateIdempotencyKey, monveApi } from './utils/api.js';

function mergeServerProducts(baseProducts, serverItems) {
  if (!Array.isArray(serverItems) || serverItems.length === 0) return baseProducts;
  const byId = new Map(serverItems.map((item) => [item.id, item]));
  return baseProducts.map((localItem) => {
    const remote = byId.get(localItem.id);
    if (!remote) return localItem;
    return {
      ...localItem,
      price: typeof remote.price === 'number' ? remote.price : localItem.price,
      stock: typeof remote.stock === 'number' ? remote.stock : localItem.stock,
      stockBySize: remote.stockBySize || localItem.stockBySize,
      rating: typeof remote.rating === 'number' ? remote.rating : localItem.rating,
      reviewCount:
        typeof remote.reviewCount === 'number'
          ? remote.reviewCount
          : localItem.reviewCount,
    };
  });
}

const ProductDetailPage = lazy(() => import('./pages/ProductDetailPage.jsx'));
const WishlistPage = lazy(() => import('./pages/WishlistPage.jsx'));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage.jsx'));
const OrdersPage = lazy(() => import('./pages/OrdersPage.jsx'));
const AccountPage = lazy(() => import('./pages/AccountPage.jsx'));
const AdminPage = lazy(() => import('./pages/AdminPage.jsx'));
const AuthPage = lazy(() => import('./pages/AuthPage.jsx'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage.jsx'));

const STORAGE_KEYS = {
  cart: 'monve_multi_bag_v1',
  theme: 'monve_theme_v1',
  wishlist: 'monve_wishlist_v1',
  recent: 'monve_recently_viewed_v1',
  coupon: 'monve_coupon_v1',
  addresses: 'monve_addresses_v1',
  orders: 'monve_orders_v1',
  reviews: 'monve_reviews_v1',
  inventory: 'monve_inventory_overrides_v1',
  users: 'monve_users_v1',
  session: 'monve_session_v1',
};

function loadSession() {
  try {
    const rawLocal = window.localStorage.getItem(STORAGE_KEYS.session);
    if (rawLocal) return JSON.parse(rawLocal);
    const rawSession = window.sessionStorage.getItem(STORAGE_KEYS.session);
    if (rawSession) return JSON.parse(rawSession);
  } catch {
    // Ignore storage access errors
  }
  return null;
}

function saveSession(session) {
  try {
    window.localStorage.removeItem(STORAGE_KEYS.session);
    window.sessionStorage.removeItem(STORAGE_KEYS.session);
    if (!session) return;
    if (session.rememberMe) {
      window.localStorage.setItem(STORAGE_KEYS.session, JSON.stringify(session));
    } else {
      window.sessionStorage.setItem(STORAGE_KEYS.session, JSON.stringify(session));
    }
  } catch {
    // Ignore storage errors
  }
}

function loadJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function saveJson(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

function loadInitialTheme() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEYS.theme);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // Ignore storage errors
  }
  const attr = document.documentElement.dataset.theme;
  return attr === 'light' || attr === 'dark' ? attr : 'dark';
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

function RouteFallback() {
  return (
    <div className="max-w-[1440px] mx-auto px-6 md:px-12 py-24 text-center">
      <p className="text-xs text-[var(--monve-text-subtle)]">
        Loading view...
      </p>
    </div>
  );
}

function RequireAuth({ session, children }) {
  const location = useLocation();
  if (!session) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    );
  }
  return children;
}

function ShopRouteWrapper({
  products,
  wishlistIds,
  recentlyViewedProducts,
  onToggleWishlist,
  onSelectProduct,
  onQuickAdd,
}) {
  const { category } = useParams();
  const validCategories = ['shoes', 'clothes', 'audio', 'gaming'];
  const activeCategory = validCategories.includes(category) ? category : 'all';

  return (
    <ShopPage
      products={products}
      activeCategory={activeCategory}
      wishlistIds={wishlistIds}
      recentlyViewedProducts={recentlyViewedProducts}
      onToggleWishlist={onToggleWishlist}
      onSelectProduct={onSelectProduct}
      onQuickAdd={onQuickAdd}
    />
  );
}

function MonveAppShell() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const isHomePage = pathname === '/';

  const [theme, setTheme] = useState(loadInitialTheme);
  const [users, setUsers] = useState(() => loadJson(STORAGE_KEYS.users, SEED_USERS));
  const [session, setSession] = useState(loadSession);
  const [inventoryOverrides, setInventoryOverrides] = useState(() =>
    loadJson(STORAGE_KEYS.inventory, {})
  );
  const [cartItems, setCartItems] = useState(() => loadJson(STORAGE_KEYS.cart, []));
  const [wishlistIds, setWishlistIds] = useState(() =>
    loadJson(STORAGE_KEYS.wishlist, [])
  );
  const [recentlyViewedIds, setRecentlyViewedIds] = useState(() =>
    loadJson(STORAGE_KEYS.recent, [])
  );
  const [appliedCouponCode, setAppliedCouponCode] = useState(() =>
    loadJson(STORAGE_KEYS.coupon, '')
  );
  const [addresses, setAddresses] = useState(() =>
    loadJson(STORAGE_KEYS.addresses, SEED_ADDRESSES)
  );
  const [orders, setOrders] = useState(() =>
    loadJson(STORAGE_KEYS.orders, SEED_ORDERS)
  );
  const [customReviewsByProduct, setCustomReviewsByProduct] = useState(() =>
    loadJson(STORAGE_KEYS.reviews, {})
  );
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [modalEntry, setModalEntry] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [apiStatus, setApiStatus] = useState('checking');
  const [serverProducts, setServerProducts] = useState(null);
  const themeMorphTimerRef = useRef(null);
  const apiOnline = apiStatus === 'online';

  const showToast = useCallback((message, tone = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2800);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    // Clear one-shot inline FOUC guard once CSS variables take over
    root.style.backgroundColor = '';
    root.style.colorScheme = '';
    try {
      window.localStorage.setItem(STORAGE_KEYS.theme, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  useEffect(() => saveJson(STORAGE_KEYS.users, users), [users]);
  useEffect(() => saveSession(session), [session]);
  useEffect(() => saveJson(STORAGE_KEYS.inventory, inventoryOverrides), [inventoryOverrides]);
  useEffect(() => saveJson(STORAGE_KEYS.cart, cartItems), [cartItems]);
  useEffect(() => saveJson(STORAGE_KEYS.wishlist, wishlistIds), [wishlistIds]);
  useEffect(() => saveJson(STORAGE_KEYS.recent, recentlyViewedIds), [recentlyViewedIds]);
  useEffect(() => saveJson(STORAGE_KEYS.coupon, appliedCouponCode), [appliedCouponCode]);
  useEffect(() => saveJson(STORAGE_KEYS.addresses, addresses), [addresses]);
  useEffect(() => saveJson(STORAGE_KEYS.orders, orders), [orders]);
  useEffect(() => saveJson(STORAGE_KEYS.reviews, customReviewsByProduct), [customReviewsByProduct]);

  const refreshProductsFromApi = useCallback(async () => {
    try {
      const data = await monveApi.catalog.listProducts();
      if (Array.isArray(data.items)) {
        setServerProducts(data.items);
      }
    } catch {
      // Keep current catalog snapshot if background refresh fails
    }
  }, []);

  const hydrateAccountFromApi = useCallback(async () => {
    try {
      const [wishlistRes, addressesRes, ordersRes] = await Promise.all([
        monveApi.account.getWishlist(),
        monveApi.account.listAddresses(),
        monveApi.orders.list(),
      ]);
      if (Array.isArray(wishlistRes.items)) setWishlistIds(wishlistRes.items);
      if (Array.isArray(addressesRes.addresses)) setAddresses(addressesRes.addresses);
      if (Array.isArray(ordersRes.orders)) setOrders(ordersRes.orders);
    } catch {
      // Leave current local view intact if hydration fails
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function bootstrapApi() {
      try {
        await monveApi.health();
        const catalogRes = await monveApi.catalog.listProducts();
        if (cancelled) return;
        setApiStatus('online');
        if (Array.isArray(catalogRes.items)) {
          setServerProducts(catalogRes.items);
        }

        // Only verify /api/auth/me when a local session exists to avoid 401 console noise for guests
        if (loadSession()) {
          try {
            const { user } = await monveApi.auth.me();
            if (cancelled) return;
            setSession((prev) => toPublicSession(user, prev?.rememberMe ?? true));
            await hydrateAccountFromApi();
          } catch (err) {
            if (err instanceof ApiHttpError && err.status === 401 && !cancelled) {
              setSession(null);
            }
          }
        }
      } catch {
        if (!cancelled) setApiStatus('offline');
      }
    }
    bootstrapApi();
    return () => {
      cancelled = true;
    };
  }, [hydrateAccountFromApi]);

  const liveProducts = useMemo(() => {
    if (apiOnline && serverProducts) {
      return mergeServerProducts(CATALOG_PRODUCTS, serverProducts);
    }
    return applyInventoryOverrides(CATALOG_PRODUCTS, inventoryOverrides);
  }, [apiOnline, serverProducts, inventoryOverrides]);

  const totals = calculateDiscountedTotals(cartItems, appliedCouponCode);

  const recentlyViewedProducts = useMemo(
    () =>
      recentlyViewedIds
        .map((id) => liveProducts.find((p) => p.id === id))
        .filter(Boolean),
    [recentlyViewedIds, liveProducts]
  );

  const toggleTheme = useCallback(() => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    const prefersReducedMotion = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)'
    )?.matches;

    if (prefersReducedMotion) {
      setTheme(nextTheme);
      return;
    }

    const root = document.documentElement;
    root.classList.add('monve-theme-morph');
    // Force style recalc so the transition class is active before data-theme flips
    void root.offsetWidth;
    root.dataset.theme = nextTheme;
    setTheme(nextTheme);

    if (themeMorphTimerRef.current) {
      window.clearTimeout(themeMorphTimerRef.current);
    }
    themeMorphTimerRef.current = window.setTimeout(() => {
      root.classList.remove('monve-theme-morph');
      themeMorphTimerRef.current = null;
    }, 480);
  }, [theme]);

  useEffect(() => {
    return () => {
      if (themeMorphTimerRef.current) {
        window.clearTimeout(themeMorphTimerRef.current);
      }
      document.documentElement.classList.remove('monve-theme-morph');
    };
  }, []);

  const redirectToSignIn = useCallback(
    (fromPath, message = 'Sign in to continue shopping.') => {
      showToast(message, 'info');
      navigate('/login', { state: { from: fromPath } });
    },
    [navigate, showToast]
  );

  const handleEnterShop = useCallback(
    (category = 'all') => {
      const targetPath = category === 'all' ? '/shop' : `/shop/${category}`;
      if (!session) {
        redirectToSignIn(targetPath, 'Sign in to open the shop.');
        return;
      }
      navigate(targetPath);
    },
    [session, navigate, redirectToSignIn]
  );

  const handleOpenCart = useCallback(() => {
    if (!session) {
      redirectToSignIn('/shop', 'Sign in to view your bag.');
      return;
    }
    setIsCartOpen(true);
  }, [session, redirectToSignIn]);

  const handleAddToCart = useCallback(
    (product, quantity = 1, size = '') => {
      if (!session) {
        redirectToSignIn(
          `/product/${product.id}`,
          'Sign in to add items to your bag.'
        );
        return;
      }
      setCartItems((prev) => addToCart(prev, product, quantity, size));
      showToast(`Added ${product.name}${size ? ` (Size ${size})` : ''} to bag.`);
    },
    [session, redirectToSignIn, showToast]
  );

  const handleModalAdd = useCallback(
    (product, quantity = 1, size = '') => {
      if (!session) {
        setModalEntry(null);
        redirectToSignIn(
          `/product/${product.id}`,
          'Sign in to add items to your bag.'
        );
        return;
      }
      setCartItems((prev) => addToCart(prev, product, quantity, size));
      setIsCartOpen(true);
      showToast(`Added ${product.name}${size ? ` (Size ${size})` : ''} to bag.`);
    },
    [session, redirectToSignIn, showToast]
  );

  const handleToggleWishlist = useCallback(
    async (productId) => {
      if (!session) {
        redirectToSignIn('/wishlist', 'Sign in to save items to your wishlist.');
        return;
      }
      const product = liveProducts.find((p) => p.id === productId);
      if (apiOnline) {
        try {
          const res = await monveApi.account.toggleWishlist(productId);
          setWishlistIds(res.items);
          if (product) {
            showToast(
              res.saved
                ? `Saved ${product.name} to wishlist.`
                : `Removed ${product.name} from wishlist.`,
              'info'
            );
          }
        } catch (err) {
          showToast(err.message || 'Could not update wishlist.', 'error');
        }
        return;
      }
      const exists = wishlistIds.includes(productId);
      setWishlistIds((prev) => toggleWishlistItem(prev, productId));
      if (product) {
        showToast(
          exists
            ? `Removed ${product.name} from wishlist.`
            : `Saved ${product.name} to wishlist.`,
          'info'
        );
      }
    },
    [session, redirectToSignIn, apiOnline, wishlistIds, liveProducts, showToast]
  );

  const handleRecordView = useCallback((productId) => {
    setRecentlyViewedIds((prev) => pushRecentlyViewed(prev, productId, 6));
  }, []);

  const handleMoveWishlistToBag = useCallback(
    (product, size) => {
      setCartItems((prev) => addToCart(prev, product, 1, size));
      setWishlistIds((prev) => prev.filter((id) => id !== product.id));
      setIsCartOpen(true);
      showToast(`Moved ${product.name} to bag.`);
    },
    [showToast]
  );

  const handleSaveForLater = useCallback(
    (item) => {
      setCartItems((prev) => removeFromCart(prev, item.key));
      setWishlistIds((prev) =>
        prev.includes(item.productId) ? prev : [item.productId, ...prev]
      );
      showToast(`Saved ${item.name} for later.`, 'info');
    },
    [showToast]
  );

  const handleAddReview = useCallback(
    async (productId, review) => {
      if (apiOnline && session) {
        try {
          const res = await monveApi.catalog.addReview(productId, review);
          setCustomReviewsByProduct((prev) => ({
            ...prev,
            [productId]: [res.review, ...(prev[productId] || [])],
          }));
          showToast('Review submitted. Thank you for sharing.');
          refreshProductsFromApi();
        } catch (err) {
          showToast(err.message || 'Unable to submit review.', 'error');
        }
        return;
      }
      setCustomReviewsByProduct((prev) => ({
        ...prev,
        [productId]: [review, ...(prev[productId] || [])],
      }));
      showToast('Review submitted. Thank you for sharing.');
    },
    [apiOnline, session, refreshProductsFromApi, showToast]
  );

  const handleCreateRestockAlert = useCallback(
    async (productId, size, email) => {
      if (!apiOnline) return;
      try {
        await monveApi.catalog.createRestockAlert(productId, { size, email });
      } catch (err) {
        showToast(err.message || 'Unable to save restock alert.', 'error');
      }
    },
    [apiOnline, showToast]
  );

  const handleSaveAddress = useCallback(
    async (newAddr) => {
      if (apiOnline && session) {
        try {
          const { address } = await monveApi.account.createAddress(newAddr);
          setAddresses((prev) =>
            address.isDefault
              ? [address, ...prev.map((a) => ({ ...a, isDefault: false }))]
              : [address, ...prev]
          );
          showToast(`Saved "${address.label}" address.`);
        } catch (err) {
          showToast(err.message || 'Unable to save address.', 'error');
        }
        return;
      }
      setAddresses((prev) => [newAddr, ...prev]);
      showToast(`Saved "${newAddr.label}" address.`);
    },
    [apiOnline, session, showToast]
  );

  const handleSetDefaultAddress = useCallback(
    async (addrId) => {
      if (apiOnline && session) {
        try {
          await monveApi.account.setDefaultAddress(addrId);
        } catch (err) {
          showToast(err.message || 'Unable to update default address.', 'error');
          return;
        }
      }
      setAddresses((prev) =>
        prev.map((a) => ({ ...a, isDefault: a.id === addrId }))
      );
      showToast('Updated default shipping address.', 'info');
    },
    [apiOnline, session, showToast]
  );

  const handleDeleteAddress = useCallback(
    async (addrId) => {
      if (apiOnline && session) {
        try {
          await monveApi.account.deleteAddress(addrId);
        } catch (err) {
          showToast(err.message || 'Unable to remove address.', 'error');
          return;
        }
      }
      setAddresses((prev) => prev.filter((a) => a.id !== addrId));
      showToast('Address removed.', 'info');
    },
    [apiOnline, session, showToast]
  );

  const handlePlaceOrder = useCallback(
    async (order) => {
      if (apiOnline && session) {
        try {
          const payload = {
            items: order.items.map((item) => ({
              productId: item.productId,
              size: item.size || '',
              quantity: item.quantity,
            })),
            address: order.address,
            paymentMethod: order.paymentMethod,
            couponCode: order.couponCode || '',
          };
          const { order: serverOrder } = await monveApi.orders.create(
            payload,
            generateIdempotencyKey('checkout')
          );
          setOrders((prev) => [serverOrder, ...prev.filter((o) => o.id !== serverOrder.id)]);
          setCartItems([]);
          setAppliedCouponCode('');
          refreshProductsFromApi();
          showToast(`Order ${serverOrder.id} placed successfully.`);
          return serverOrder;
        } catch (err) {
          showToast(err.message || 'Could not place order.', 'error');
          throw err;
        }
      }
      setOrders((prev) => [order, ...prev]);
      setCartItems([]);
      setAppliedCouponCode('');
      showToast(`Order ${order.id} placed successfully.`);
      return order;
    },
    [apiOnline, session, refreshProductsFromApi, showToast]
  );

  const handleAdvanceOrderStatus = useCallback(
    async (orderId) => {
      const target = orders.find((o) => o.id === orderId);
      if (!target) return;
      const next = advanceOrderStatus(target);
      if (apiOnline && session?.role === 'admin' && next.status !== target.status) {
        try {
          const { order } = await monveApi.admin.updateOrderStatus(orderId, next.status);
          setOrders((prev) => prev.map((o) => (o.id === orderId ? order : o)));
          showToast(`Updated shipment status for ${orderId}.`);
        } catch (err) {
          showToast(err.message || 'Unable to advance order status.', 'error');
        }
        return;
      }
      setOrders((prev) =>
        prev.map((order) => (order.id === orderId ? next : order))
      );
      showToast(`Updated shipment status for ${orderId}.`);
    },
    [orders, apiOnline, session, showToast]
  );

  const handleSetOrderStatus = useCallback(
    async (orderId, nextStatus) => {
      if (apiOnline && session?.role === 'admin') {
        try {
          const { order } = await monveApi.admin.updateOrderStatus(orderId, nextStatus);
          setOrders((prev) => prev.map((o) => (o.id === orderId ? order : o)));
          showToast(`Order ${orderId} set to ${nextStatus}.`);
        } catch (err) {
          showToast(err.message || 'Unable to update order status.', 'error');
        }
        return;
      }
      setOrders((prev) =>
        prev.map((order) =>
          order.id === orderId ? setOrderStatus(order, nextStatus) : order
        )
      );
      showToast(`Order ${orderId} set to ${nextStatus}.`);
    },
    [apiOnline, session, showToast]
  );

  const handleCancelOrder = useCallback(
    async (orderId, reason) => {
      if (apiOnline && session) {
        try {
          const { order } = await monveApi.orders.cancel(orderId, reason);
          setOrders((prev) => prev.map((o) => (o.id === orderId ? order : o)));
          refreshProductsFromApi();
          showToast(`Order ${orderId} cancelled.`, 'info');
        } catch (err) {
          showToast(err.message || 'Unable to cancel order.', 'error');
        }
        return;
      }
      setOrders((prev) =>
        prev.map((order) =>
          order.id === orderId ? cancelOrderRecord(order, reason) : order
        )
      );
      showToast(`Order ${orderId} cancelled.`, 'info');
    },
    [apiOnline, session, refreshProductsFromApi, showToast]
  );

  const handleRequestReturn = useCallback(
    async (orderId, reason) => {
      if (apiOnline && session) {
        try {
          const { order } = await monveApi.orders.requestReturn(orderId, reason);
          setOrders((prev) => prev.map((o) => (o.id === orderId ? order : o)));
          showToast(`Return requested for ${orderId}.`, 'info');
        } catch (err) {
          showToast(err.message || 'Unable to request return.', 'error');
        }
        return;
      }
      setOrders((prev) =>
        prev.map((order) =>
          order.id === orderId ? requestReturnRecord(order, reason) : order
        )
      );
      showToast(`Return requested for ${orderId}.`, 'info');
    },
    [apiOnline, session, showToast]
  );

  const handleReorder = useCallback(
    (order) => {
      if (!order?.items?.length) return;
      const itemsToAdd = [];
      let addedCount = 0;
      let skippedCount = 0;

      order.items.forEach((item) => {
        const product = liveProducts.find((p) => p.id === item.productId);
        if (!product) {
          skippedCount += 1;
          return;
        }
        const size = item.size || '';
        const available = getAvailableStock(product, size);
        if (available <= 0) {
          skippedCount += 1;
          return;
        }
        const qtyToAdd = Math.min(item.quantity || 1, available);
        itemsToAdd.push({ product, qty: qtyToAdd, size });
        addedCount += qtyToAdd;
      });

      if (addedCount === 0) {
        showToast('Those items are currently out of stock.', 'info');
        return;
      }

      setCartItems((prev) =>
        itemsToAdd.reduce(
          (nextCart, entry) => addToCart(nextCart, entry.product, entry.qty, entry.size),
          prev
        )
      );
      setIsCartOpen(true);
      if (skippedCount > 0) {
        showToast(
          `Added ${addedCount} ${addedCount === 1 ? 'item' : 'items'} from ${order.id}; ${skippedCount} unavailable.`,
          'info'
        );
      } else {
        showToast(
          `Added ${addedCount} ${addedCount === 1 ? 'item' : 'items'} from ${order.id} to bag.`
        );
      }
    },
    [liveProducts, showToast]
  );

  const handleUpdateStock = useCallback(
    async (product, size, nextQty) => {
      const safeQty = Math.max(0, Math.floor(Number(nextQty) || 0));
      if (apiOnline && session?.role === 'admin') {
        try {
          const { product: updated } = await monveApi.admin.updateInventory(
            product.id,
            size || '',
            safeQty
          );
          setServerProducts((prev) =>
            prev
              ? prev.map((item) => (item.id === updated.id ? updated : item))
              : [updated]
          );
          showToast(
            `Stock updated: ${product.name}${size ? ` (${size})` : ''} → ${safeQty}`
          );
        } catch (err) {
          showToast(err.message || 'Unable to update stock.', 'error');
        }
        return;
      }
      setInventoryOverrides((prev) =>
        updateInventoryOverride(prev, product, size, safeQty)
      );
      showToast(
        `Stock updated: ${product.name}${size ? ` (${size})` : ''} → ${safeQty}`
      );
    },
    [apiOnline, session, showToast]
  );

  const handleResetStock = useCallback(() => {
    setInventoryOverrides({});
    if (apiOnline) {
      refreshProductsFromApi();
    }
    showToast('Inventory reset to default catalog quantities.', 'info');
  }, [apiOnline, refreshProductsFromApi, showToast]);

  const handleSignInSuccess = useCallback(
    (user, rememberMe = true) => {
      const nextSession = toPublicSession(user, rememberMe);
      setSession(nextSession);
      if (apiOnline) {
        hydrateAccountFromApi();
      }
      showToast(`Signed in as ${user.fullName}.`);
    },
    [apiOnline, hydrateAccountFromApi, showToast]
  );

  const handleRegisterUser = useCallback(
    (nextUsers, newUser) => {
      setUsers(nextUsers);
      setSession(toPublicSession(newUser, true));
      if (apiOnline) {
        hydrateAccountFromApi();
      }
      showToast(`Account created. Welcome, ${newUser.fullName}.`);
    },
    [apiOnline, hydrateAccountFromApi, showToast]
  );

  const handleSignOut = useCallback(() => {
    if (apiOnline) {
      monveApi.auth.logout().catch(() => {});
    }
    setSession(null);
    setIsCartOpen(false);
    setModalEntry(null);
    showToast('Signed out.', 'info');
    navigate('/');
  }, [apiOnline, showToast, navigate]);

  return (
    <MotionConfig
      reducedMotion="user"
      transition={{ duration: 0.55, ease: [0, 0.71, 0.2, 1.01] }}
    >
      <div className="min-h-screen flex flex-col bg-[var(--monve-bg)] text-[var(--monve-text)]">
        <ScrollToTop />

        <AnnouncementBar />

        <Navbar
          theme={theme}
          onToggleTheme={toggleTheme}
          cartCount={totals.itemCount}
          wishlistCount={wishlistIds.length}
          session={session}
          products={liveProducts}
          onOpenCart={handleOpenCart}
          onSignOut={handleSignOut}
        />

        <main className="flex-1">
          <Suspense fallback={<RouteFallback />}>
            <Routes>
              <Route
                path="/"
                element={
                  <LandingPage
                    onEnterShop={handleEnterShop}
                    onInspectProduct={(product) =>
                      setModalEntry({ product, showcaseOnly: true })
                    }
                  />
                }
              />
              <Route
                path="/shop"
                element={
                  <RequireAuth session={session}>
                    <ShopRouteWrapper
                      products={liveProducts}
                      wishlistIds={wishlistIds}
                      recentlyViewedProducts={recentlyViewedProducts}
                      onToggleWishlist={handleToggleWishlist}
                      onSelectProduct={(product) =>
                        setModalEntry({ product, showcaseOnly: false })
                      }
                      onQuickAdd={handleAddToCart}
                    />
                  </RequireAuth>
                }
              />
              <Route
                path="/shop/:category"
                element={
                  <RequireAuth session={session}>
                    <ShopRouteWrapper
                      products={liveProducts}
                      wishlistIds={wishlistIds}
                      recentlyViewedProducts={recentlyViewedProducts}
                      onToggleWishlist={handleToggleWishlist}
                      onSelectProduct={(product) =>
                        setModalEntry({ product, showcaseOnly: false })
                      }
                      onQuickAdd={handleAddToCart}
                    />
                  </RequireAuth>
                }
              />
              <Route
                path="/product/:productId"
                element={
                  <RequireAuth session={session}>
                    <ProductDetailPage
                      products={liveProducts}
                      wishlistIds={wishlistIds}
                      recentlyViewedProducts={recentlyViewedProducts}
                      customReviewsByProduct={customReviewsByProduct}
                      session={session}
                      onToggleWishlist={handleToggleWishlist}
                      onAddToCart={handleModalAdd}
                      onRecordView={handleRecordView}
                      onAddReview={handleAddReview}
                      onCreateRestockAlert={handleCreateRestockAlert}
                    />
                  </RequireAuth>
                }
              />
              <Route
                path="/wishlist"
                element={
                  <RequireAuth session={session}>
                    <WishlistPage
                      products={liveProducts}
                      wishlistIds={wishlistIds}
                      onToggleWishlist={handleToggleWishlist}
                      onMoveToBag={handleMoveWishlistToBag}
                    />
                  </RequireAuth>
                }
              />
              <Route
                path="/checkout"
                element={
                  <RequireAuth session={session}>
                    <CheckoutPage
                      cartItems={cartItems}
                      addresses={addresses}
                      appliedCouponCode={appliedCouponCode}
                      onApplyCoupon={setAppliedCouponCode}
                      onClearCoupon={() => setAppliedCouponCode('')}
                      onSaveAddress={handleSaveAddress}
                      onDeleteAddress={handleDeleteAddress}
                      onPlaceOrder={handlePlaceOrder}
                    />
                  </RequireAuth>
                }
              />
              <Route
                path="/orders"
                element={
                  <RequireAuth session={session}>
                    <OrdersPage
                      orders={orders}
                      onAdvanceOrderStatus={handleAdvanceOrderStatus}
                      onCancelOrder={handleCancelOrder}
                      onRequestReturn={handleRequestReturn}
                      onReorder={handleReorder}
                    />
                  </RequireAuth>
                }
              />
              <Route
                path="/orders/:orderId"
                element={
                  <RequireAuth session={session}>
                    <OrdersPage
                      orders={orders}
                      onAdvanceOrderStatus={handleAdvanceOrderStatus}
                      onCancelOrder={handleCancelOrder}
                      onRequestReturn={handleRequestReturn}
                      onReorder={handleReorder}
                    />
                  </RequireAuth>
                }
              />
              <Route
                path="/login"
                element={
                  <AuthPage
                    mode="login"
                    users={users}
                    apiOnline={apiOnline}
                    onSignInSuccess={handleSignInSuccess}
                    onRegisterUser={handleRegisterUser}
                    onUpdateUsers={setUsers}
                    onNotify={showToast}
                  />
                }
              />
              <Route
                path="/signup"
                element={
                  <AuthPage
                    mode="signup"
                    users={users}
                    apiOnline={apiOnline}
                    onSignInSuccess={handleSignInSuccess}
                    onRegisterUser={handleRegisterUser}
                    onUpdateUsers={setUsers}
                    onNotify={showToast}
                  />
                }
              />
              <Route
                path="/forgot-password"
                element={
                  <AuthPage
                    mode="forgot"
                    users={users}
                    apiOnline={apiOnline}
                    onSignInSuccess={handleSignInSuccess}
                    onRegisterUser={handleRegisterUser}
                    onUpdateUsers={setUsers}
                    onNotify={showToast}
                  />
                }
              />
              <Route
                path="/account"
                element={
                  <AccountPage
                    session={session}
                    onSignOut={handleSignOut}
                    addresses={addresses}
                    ordersCount={orders.length}
                    wishlistCount={wishlistIds.length}
                    onSaveAddress={handleSaveAddress}
                    onSetDefaultAddress={handleSetDefaultAddress}
                    onDeleteAddress={handleDeleteAddress}
                  />
                }
              />
              <Route
                path="/admin"
                element={
                  <AdminPage
                    products={liveProducts}
                    orders={orders}
                    session={session}
                    apiOnline={apiOnline}
                    onUpdateStock={handleUpdateStock}
                    onResetStock={handleResetStock}
                    onSetOrderStatus={handleSetOrderStatus}
                  />
                }
              />
              <Route path="/home" element={<Navigate to="/" replace />} />
              <Route path="/landing" element={<Navigate to="/" replace />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </main>

        {isHomePage && <NewsletterBlock />}

        {isHomePage && (
          <Footer
            onNavigate={(page, category = 'all') => {
              if (page === 'home' || page === 'landing') {
                navigate('/');
              } else if (page === 'shop') {
                handleEnterShop(category);
              } else {
                navigate(`/${page}`);
              }
            }}
          />
        )}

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
            handleEnterShop(category);
          }}
          onClose={() => setModalEntry(null)}
          onAddToCart={handleModalAdd}
        />

        <CartDrawer
          isOpen={Boolean(session) && isCartOpen}
          items={cartItems}
          appliedCouponCode={appliedCouponCode}
          onApplyCoupon={(code) => {
            setAppliedCouponCode(code);
            showToast(`Promo ${code} applied.`);
          }}
          onClearCoupon={() => {
            setAppliedCouponCode('');
            showToast('Promo code removed.', 'info');
          }}
          onClose={() => setIsCartOpen(false)}
          onUpdateQuantity={(key, delta) =>
            setCartItems((prev) => updateCartQuantity(prev, key, delta))
          }
          onRemoveItem={(key) =>
            setCartItems((prev) => removeFromCart(prev, key))
          }
          onSaveForLater={handleSaveForLater}
          onPlaceOrder={handlePlaceOrder}
        />

        <ToastHost toasts={toasts} onDismiss={dismissToast} />
      </div>
    </MotionConfig>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <MonveAppShell />
      </BrowserRouter>
    </ErrorBoundary>
  );
}
