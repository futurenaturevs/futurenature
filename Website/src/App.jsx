import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import Home from './components/Home.jsx';
import ProductsPage from './components/ProductsPage.jsx';
import RecipesPage from './components/RecipesPage.jsx';
import AboutPage from './components/AboutPage.jsx';
import ContactPage from './components/ContactPage.jsx';
import SplashScreen from './components/SplashScreen.jsx';
import AuthModal from './components/AuthModal.jsx';
import CartDrawer from './components/CartDrawer.jsx';
import {
  getCustomerSession,
  loadDeals,
  loadProducts,
} from './data/adminStore.js';
import './styles/scroll-animations.css';

const CART_STORAGE_KEY = 'fn_cart_v1';

function loadStoredCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}
import useScrollAnimations from './utils/useScrollAnimations.js';

const AdminApp = lazy(() => import('./components/admin/AdminApp.jsx'));

const PAGE_ROUTES = ['home', 'products', 'about', 'recipes', 'contact'];

const getInitialPage = () => {
  if (typeof window === 'undefined') return 'home';
  const seg = window.location.pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
  return PAGE_ROUTES.includes(seg) ? seg : 'home';
};

const isAdminPath = () =>
  typeof window !== 'undefined' && /^\/admin\/?$/i.test(window.location.pathname);

export default function App() {
  const [isAdminRoute, setIsAdminRoute] = useState(isAdminPath);
  const [splashDone, setSplashDone] = useState(() => {
    try {
      return sessionStorage.getItem('fn_splash_seen') === '1';
    } catch {
      return false;
    }
  });
  const [currentPage, setCurrentPage] = useState(getInitialPage);
  const [cartItems, setCartItems] = useState(loadStoredCart);
  const [cartOpen, setCartOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [customer, setCustomer] = useState(getCustomerSession);

  const bagCount = cartItems.reduce((sum, item) => sum + item.qty, 0);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // ignore storage quota errors
    }
  }, [cartItems]);

  // Open customer login/signup modal or cart drawer from any Navbar
  useEffect(() => {
    const onOpenAuth = () => setAuthOpen(true);
    const onOpenCart = () => setCartOpen(true);
    window.addEventListener('fn:open-auth', onOpenAuth);
    window.addEventListener('fn:open-cart', onOpenCart);
    return () => {
      window.removeEventListener('fn:open-auth', onOpenAuth);
      window.removeEventListener('fn:open-cart', onOpenCart);
    };
  }, []);

  // Warm cache & wake Render API immediately on app load so Products load instantaneously
  useEffect(() => {
    loadProducts().catch(() => {});
    loadDeals().catch(() => {});
  }, []);

  // Sync browser back/forward navigation
  useEffect(() => {
    const onPopState = () => {
      setIsAdminRoute(isAdminPath());
      setCurrentPage(getInitialPage());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useScrollAnimations(isAdminRoute ? 'admin' : currentPage, isAdminRoute || splashDone);

  const handleSplashComplete = useCallback(() => {
    try {
      sessionStorage.setItem('fn_splash_seen', '1');
    } catch {
      // ignore storage errors
    }
    setSplashDone(true);
  }, []);

  const handleAddToCart = useCallback((product, amount = 1, size = '') => {
    if (!product || typeof product === 'number') return;
    const key = size ? `${product.id}__${size}` : String(product.id);
    const price =
      product.displayPrice != null && product.displayPrice !== ''
        ? Number(product.displayPrice)
        : Number(product.price) || 0;
    const basePrice = Number(product.price) || 0;
    const originalPrice =
      basePrice > price
        ? basePrice
        : product.originalPrice && Number(product.originalPrice) > price
          ? Number(product.originalPrice)
          : null;

    setCartItems((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key ? { ...item, qty: item.qty + amount } : item
        );
      }
      return [
        ...prev,
        {
          key,
          id: product.id,
          title: product.title || 'Honey',
          titleTa: product.titleTa || '',
          price,
          originalPrice,
          image: product.image || '',
          size,
          qty: amount,
        },
      ];
    });
  }, []);

  const handleUpdateCartQty = useCallback((key, nextQty) => {
    if (nextQty <= 0) {
      setCartItems((prev) => prev.filter((item) => item.key !== key));
      return;
    }
    setCartItems((prev) =>
      prev.map((item) => (item.key === key ? { ...item, qty: nextQty } : item))
    );
  }, []);

  const handleRemoveFromCart = useCallback((key) => {
    setCartItems((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const handleClearCart = useCallback(() => {
    setCartItems([]);
  }, []);

  const handleNavigate = useCallback((page, hash) => {
    const targetPath = page === 'home' ? '/' : `/${page}`;
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
    setIsAdminRoute(false);
    setCurrentPage(page);
    if (hash) {
      setTimeout(() => {
        const el = document.querySelector(hash);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const handleBackToStore = useCallback(() => {
    window.history.pushState({}, '', '/');
    setIsAdminRoute(false);
    setCurrentPage('home');
    setSplashDone(true);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  if (isAdminRoute) {
    return (
      <Suspense
        fallback={
          <div
            style={{
              minHeight: '100vh',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: 'var(--bg-color)',
              color: 'var(--text-primary)',
              fontFamily: "'Poppins', sans-serif",
            }}
          >
            Loading admin portal...
          </div>
        }
      >
        <AdminApp onBackToStore={handleBackToStore} />
      </Suspense>
    );
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'products':
        return (
          <ProductsPage
            bagCount={bagCount}
            cartItems={cartItems}
            onAddToBag={handleAddToCart}
            onUpdateCartQty={handleUpdateCartQty}
            onNavigate={handleNavigate}
          />
        );
      case 'recipes':
        return (
          <RecipesPage bagCount={bagCount} onNavigate={handleNavigate} />
        );
      case 'about':
        return <AboutPage bagCount={bagCount} onNavigate={handleNavigate} />;
      case 'contact':
        return (
          <ContactPage bagCount={bagCount} onNavigate={handleNavigate} />
        );
      default:
        return (
          <Home
            splashDone={splashDone}
            bagCount={bagCount}
            cartItems={cartItems}
            onAddToBag={handleAddToCart}
            onUpdateCartQty={handleUpdateCartQty}
            onNavigate={handleNavigate}
          />
        );
    }
  };

  return (
    <>
      {renderPage()}
      {!splashDone && <SplashScreen onComplete={handleSplashComplete} />}
      <CartDrawer
        open={cartOpen}
        items={cartItems}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateCartQty}
        onRemove={handleRemoveFromCart}
        onClear={handleClearCart}
      />
      <AuthModal
        open={authOpen}
        customer={customer}
        onClose={() => setAuthOpen(false)}
        onAuthChange={setCustomer}
      />
    </>
  );
}
