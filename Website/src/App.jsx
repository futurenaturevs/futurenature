import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import Home from './components/Home.jsx';
import ProductsPage from './components/ProductsPage.jsx';
import RecipesPage from './components/RecipesPage.jsx';
import AboutPage from './components/AboutPage.jsx';
import ContactPage from './components/ContactPage.jsx';
import SplashScreen from './components/SplashScreen.jsx';
import AuthModal from './components/AuthModal.jsx';
import {
  getCustomerSession,
  loadDeals,
  loadProducts,
} from './data/adminStore.js';
import './styles/scroll-animations.css';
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
  const [bagCount, setBagCount] = useState(0);
  const [authOpen, setAuthOpen] = useState(false);
  const [customer, setCustomer] = useState(getCustomerSession);

  // Open customer login/signup modal from any Navbar Profile button
  useEffect(() => {
    const onOpenAuth = () => setAuthOpen(true);
    window.addEventListener('fn:open-auth', onOpenAuth);
    return () => window.removeEventListener('fn:open-auth', onOpenAuth);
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

  const handleAddToBag = useCallback((amount = 1) => {
    setBagCount((count) => count + amount);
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
            onAddToBag={handleAddToBag}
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
            onAddToBag={handleAddToBag}
            onNavigate={handleNavigate}
          />
        );
    }
  };

  return (
    <>
      {renderPage()}
      {!splashDone && <SplashScreen onComplete={handleSplashComplete} />}
      <AuthModal
        open={authOpen}
        customer={customer}
        onClose={() => setAuthOpen(false)}
        onAuthChange={setCustomer}
      />
    </>
  );
}
