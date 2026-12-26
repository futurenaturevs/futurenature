import { useEffect, useMemo, useRef, useState } from 'react';
import logo from '../../assets/logo.png';
import AdminLogin from './AdminLogin.jsx';
import {
  checkApiHealth,
  deleteCustomer,
  deleteDeal,
  deleteProduct,
  getStoredSession,
  loadCustomers,
  loadDeals,
  loadProducts,
  saveDeal,
  saveProduct,
  signOutAdmin,
} from '../../data/adminStore.js';
import '../../styles/admin.css';

const EMPTY_PRODUCT = {
  id: '',
  category: 'raw',
  tag: '',
  title: '',
  titleTa: '',
  price: '',
  discountPrice: '',
  displayPrice: '',
  originalPrice: '',
  badge: '',
  origin: '',
  notes: '',
  description: '',
  descriptionTa: '',
  accent: '#E89A1C',
  image: '',
  imageAlt: '',
};

const EMPTY_DEAL = {
  id: '',
  tag: '',
  title: '',
  description: '',
  price: '',
  originalPrice: '',
  discount: '-20%',
  stockLeft: 10,
  stockTotal: 30,
  accent: '#E89A1C',
  image: '',
  imageAlt: '',
};

function makeId(prefix, title) {
  const slug = (title || prefix)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 28);
  return `${slug || prefix}-${Date.now().toString(36)}`;
}

async function translateEnToTa(text) {
  const clean = String(text || '').trim();
  if (!clean) return '';
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=ta&dt=t&q=${encodeURIComponent(clean)}`;
    const res = await fetch(url);
    if (!res.ok) return '';
    const data = await res.json();
    const parts = Array.isArray(data?.[0]) ? data[0] : [];
    const translated = parts.map((item) => item?.[0] || '').join('').trim();
    return translated;
  } catch {
    return '';
  }
}

const ADMIN_TAB_KEY = 'fn_admin_tab_v1';
const ADMIN_TABS = ['dashboard', 'deals', 'products', 'customers'];

function getInitialAdminTab() {
  try {
    const saved = sessionStorage.getItem(ADMIN_TAB_KEY);
    return ADMIN_TABS.includes(saved) ? saved : 'dashboard';
  } catch {
    return 'dashboard';
  }
}

export default function AdminApp({ onBackToStore }) {
  const [session, setSession] = useState(getStoredSession);
  const [tab, setTab] = useState(getInitialAdminTab); // 'dashboard' | 'deals' | 'products' | 'customers'
  const [products, setProducts] = useState([]);
  const [deals, setDeals] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiStatus, setApiStatus] = useState('checking'); // 'checking' | 'live' | 'offline'
  const [search, setSearch] = useState('');
  const [notice, setNotice] = useState('');

  // Modal state
  const [modalType, setModalType] = useState(null); // 'product' | 'deal' | null
  const [isNewItem, setIsNewItem] = useState(true);
  const [formData, setFormData] = useState({});
  const [saving, setSaving] = useState(false);
  const [translatingTitle, setTranslatingTitle] = useState(false);
  const [translatingDesc, setTranslatingDesc] = useState(false);
  const titleTaManualRef = useRef(false);
  const descTaManualRef = useRef(false);
  const titleTimerRef = useRef(null);
  const descTimerRef = useRef(null);

  const scheduleTitleTranslate = (englishText) => {
    if (titleTimerRef.current) clearTimeout(titleTimerRef.current);
    if (titleTaManualRef.current) return;
    if (!englishText.trim()) {
      setTranslatingTitle(false);
      setFormData((prev) => ({ ...prev, titleTa: '' }));
      return;
    }
    setTranslatingTitle(true);
    titleTimerRef.current = setTimeout(async () => {
      const ta = await translateEnToTa(englishText);
      if (ta && !titleTaManualRef.current) {
        setFormData((prev) => ({ ...prev, titleTa: ta }));
      }
      setTranslatingTitle(false);
    }, 550);
  };

  const scheduleDescTranslate = (englishText) => {
    if (descTimerRef.current) clearTimeout(descTimerRef.current);
    if (descTaManualRef.current) return;
    if (!englishText.trim()) {
      setTranslatingDesc(false);
      setFormData((prev) => ({ ...prev, descriptionTa: '' }));
      return;
    }
    setTranslatingDesc(true);
    descTimerRef.current = setTimeout(async () => {
      const ta = await translateEnToTa(englishText);
      if (ta && !descTaManualRef.current) {
        setFormData((prev) => ({ ...prev, descriptionTa: ta }));
      }
      setTranslatingDesc(false);
    }, 650);
  };

  useEffect(() => {
    return () => {
      if (titleTimerRef.current) clearTimeout(titleTimerRef.current);
      if (descTimerRef.current) clearTimeout(descTimerRef.current);
    };
  }, []);

  const showNotice = (msg) => {
    setNotice(msg);
    setTimeout(() => setNotice(''), 2600);
  };

  useEffect(() => {
    try {
      sessionStorage.setItem(ADMIN_TAB_KEY, tab);
    } catch {
      // ignore storage errors
    }
  }, [tab]);

  useEffect(() => {
    if (!session) return;
    let cancelled = false;
    setLoading(true);
    Promise.allSettled([
      loadProducts(),
      loadDeals(),
      loadCustomers(session.accessToken),
    ])
      .then(([pRes, dRes, cRes]) => {
        if (cancelled) return;
        if (pRes.status === 'fulfilled') setProducts(pRes.value);
        if (dRes.status === 'fulfilled') setDeals(dRes.value);
        if (cRes.status === 'fulfilled') setCustomers(cRes.value);
        if (pRes.status === 'rejected' && dRes.status === 'rejected') {
          showNotice(pRes.reason?.message || 'Failed to load data from API.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [session]);

  useEffect(() => {
    let cancelled = false;
    const check = async () => {
      const ok = await checkApiHealth();
      if (!cancelled) setApiStatus(ok ? 'live' : 'offline');
    };
    check();
    const timer = setInterval(check, 30000);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, []);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.tag || '').toLowerCase().includes(q)
    );
  }, [products, search]);

  const filteredDeals = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return deals;
    return deals.filter(
      (d) =>
        d.title.toLowerCase().includes(q) || (d.tag || '').toLowerCase().includes(q)
    );
  }, [deals, search]);

  const filteredCustomers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        (c.name || '').toLowerCase().includes(q) ||
        (c.email || '').toLowerCase().includes(q) ||
        (c.phone || '').toLowerCase().includes(q)
    );
  }, [customers, search]);

  const lowStockDeals = useMemo(
    () => deals.filter((d) => Number(d.stockLeft) <= 8).length,
    [deals]
  );

  const avgDiscount = useMemo(() => {
    if (!deals.length) return 0;
    const sum = deals.reduce((acc, d) => {
      const pct =
        d.originalPrice > 0
          ? Math.round(((d.originalPrice - d.price) / d.originalPrice) * 100)
          : 0;
      return acc + Math.max(0, pct);
    }, 0);
    return Math.round(sum / deals.length);
  }, [deals]);

  if (!session) {
    return <AdminLogin onLogin={setSession} onBackToStore={onBackToStore} />;
  }

  const handleLogout = () => {
    signOutAdmin();
    setSession(null);
  };

  const openAddProduct = () => {
    titleTaManualRef.current = false;
    descTaManualRef.current = false;
    setIsNewItem(true);
    setFormData({ ...EMPTY_PRODUCT });
    setModalType('product');
  };

  const openEditProduct = (product) => {
    titleTaManualRef.current = Boolean(product.titleTa);
    descTaManualRef.current = Boolean(product.descriptionTa);
    setIsNewItem(false);
    setFormData({
      ...EMPTY_PRODUCT,
      ...product,
      titleTa: product.titleTa ?? '',
      discountPrice: product.discountPrice ?? '',
      displayPrice: product.displayPrice ?? '',
      descriptionTa: product.descriptionTa ?? '',
      originalPrice: product.originalPrice ?? '',
      badge: product.badge ?? '',
    });
    setModalType('product');
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showNotice('Please select a valid image file.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setFormData((prev) => ({ ...prev, image: reader.result }));
      }
    };
    reader.readAsDataURL(file);
  };

  const openAddDeal = () => {
    setIsNewItem(true);
    setFormData({ ...EMPTY_DEAL });
    setModalType('deal');
  };

  const openEditDeal = (deal) => {
    setIsNewItem(false);
    setFormData({ ...EMPTY_DEAL, ...deal });
    setModalType('deal');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (modalType === 'product') {
        const numPrice = Number(formData.price) || 0;
        const numDiscount =
          formData.discountPrice !== '' && formData.discountPrice != null
            ? Number(formData.discountPrice)
            : null;
        const numDisplay =
          formData.displayPrice !== '' && formData.displayPrice != null
            ? Number(formData.displayPrice)
            : numDiscount != null
              ? Math.max(0, numPrice - numDiscount)
              : numPrice;
        const record = {
          ...formData,
          id: isNewItem ? makeId('prod', formData.title) : formData.id,
          category: formData.category || 'raw',
          tag: formData.tag || '',
          title: formData.title.trim(),
          titleTa: (formData.titleTa || '').trim(),
          price: numPrice,
          discountPrice: numDiscount,
          displayPrice: numDisplay,
          originalPrice: numPrice > numDisplay ? numPrice : null,
          description: (formData.description || '').trim(),
          descriptionTa: (formData.descriptionTa || '').trim(),
          badge: formData.badge?.trim() || null,
          imageAlt: formData.imageAlt || formData.title,
        };
        const updated = await saveProduct(record, isNewItem, session.accessToken);
        setProducts(updated);
        showNotice(isNewItem ? 'Product added.' : 'Product updated.');
      } else if (modalType === 'deal') {
        const record = {
          ...formData,
          id: isNewItem ? makeId('deal', formData.title) : formData.id,
          price: Number(formData.price) || 0,
          originalPrice: Number(formData.originalPrice) || 0,
          stockLeft: Number(formData.stockLeft) || 0,
          stockTotal: Math.max(1, Number(formData.stockTotal) || 1),
          imageAlt: formData.imageAlt || formData.title,
        };
        const updated = await saveDeal(record, isNewItem, session.accessToken);
        setDeals(updated);
        showNotice(isNewItem ? 'Daily deal added.' : 'Daily deal updated.');
      }
      setModalType(null);
    } catch (err) {
      showNotice(err.message || 'Could not save changes.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProduct = async (product) => {
    if (!window.confirm(`Delete product "${product.title}"?`)) return;
    try {
      const updated = await deleteProduct(product.id, session.accessToken);
      setProducts(updated);
      showNotice('Product deleted.');
    } catch (err) {
      showNotice(err.message || 'Delete failed.');
    }
  };

  const handleDeleteDeal = async (deal) => {
    if (!window.confirm(`Delete daily deal "${deal.title}"?`)) return;
    try {
      const updated = await deleteDeal(deal.id, session.accessToken);
      setDeals(updated);
      showNotice('Daily deal deleted.');
    } catch (err) {
      showNotice(err.message || 'Delete failed.');
    }
  };

  const handleDeleteCustomer = async (cust) => {
    if (!window.confirm(`Delete customer "${cust.name}"?`)) return;
    try {
      const updated = await deleteCustomer(cust.id, session.accessToken);
      setCustomers(updated);
      showNotice('Customer deleted.');
    } catch (err) {
      showNotice(err.message || 'Delete failed.');
    }
  };

  return (
    <div className="adm-shell">
      {/* Sidebar */}
      <aside className="adm-sidebar">
        <div className="adm-sidebar-brand">
          <img src={logo} alt="FutureNature" className="adm-sidebar-logo" />
          <span className="adm-sidebar-tag">Admin</span>
        </div>

        <nav className="adm-nav" aria-label="Admin sections">
          <button
            type="button"
            className={`adm-nav-btn${tab === 'dashboard' ? ' is-active' : ''}`}
            onClick={() => {
              setTab('dashboard');
              setSearch('');
            }}
          >
            Dashboard
          </button>
          <button
            type="button"
            className={`adm-nav-btn${tab === 'deals' ? ' is-active' : ''}`}
            onClick={() => {
              setTab('deals');
              setSearch('');
            }}
          >
            Daily Deals
            <span className="adm-count">{deals.length}</span>
          </button>
          <button
            type="button"
            className={`adm-nav-btn${tab === 'products' ? ' is-active' : ''}`}
            onClick={() => {
              setTab('products');
              setSearch('');
            }}
          >
            Products
            <span className="adm-count">{products.length}</span>
          </button>
          <button
            type="button"
            className={`adm-nav-btn${tab === 'customers' ? ' is-active' : ''}`}
            onClick={() => {
              setTab('customers');
              setSearch('');
            }}
          >
            Customers
            <span className="adm-count">{customers.length}</span>
          </button>
        </nav>

        <div className="adm-sidebar-footer">
          <p className="adm-session-badge">
            <span
              className={`adm-dot${
                apiStatus === 'live'
                  ? ' is-live'
                  : apiStatus === 'offline'
                    ? ' is-offline'
                    : ''
              }`}
            />
            {apiStatus === 'live'
              ? 'Supabase Live'
              : apiStatus === 'offline'
                ? 'Supabase Offline'
                : 'Checking...'}
          </p>
          <p className="adm-user-email">{session.email}</p>
          <button
            type="button"
            className="adm-side-link"
            onClick={onBackToStore}
          >
            View Store ↗
          </button>
          <button
            type="button"
            className="adm-side-link adm-logout"
            onClick={handleLogout}
          >
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="adm-main">
        {notice && (
          <div className="adm-toast" role="status">
            {notice}
          </div>
        )}

        {/* Full-Screen Editor View (Products / Daily Deals) */}
        {modalType ? (
          <section className="adm-editor-page" aria-label="Editor">
            <div className="adm-editor-topbar">
              <div>
                <button
                  type="button"
                  className="adm-editor-back"
                  onClick={() => setModalType(null)}
                >
                  ← Back to {modalType === 'deal' ? 'Daily Deals' : 'Products'}
                </button>
                <p className="adm-eyebrow">
                  {modalType === 'deal' ? 'DAILY DEALS MANAGER' : 'PRODUCT CATALOG'}
                </p>
                <h1 className="adm-title">
                  {isNewItem ? 'Create' : 'Edit'}{' '}
                  {modalType === 'deal' ? 'Daily Deal' : 'Product'}
                </h1>
              </div>

              <div className="adm-editor-top-actions">
                <button
                  type="button"
                  className="adm-btn-ghost"
                  onClick={() => setModalType(null)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  form="adm-editor-form"
                  className="adm-btn-primary"
                  disabled={saving}
                >
                  {saving
                    ? 'Saving...'
                    : isNewItem
                      ? modalType === 'deal'
                        ? 'Create Deal'
                        : 'Create Product'
                      : 'Save Changes'}
                </button>
              </div>
            </div>

            <div className="adm-editor-layout">
              <form
                id="adm-editor-form"
                className="adm-editor-card"
                onSubmit={handleSave}
              >
                {modalType === 'product' ? (
                  <>
                    {/* 1. Image */}
                    <div className="adm-field">
                      <span>Image</span>
                      <div className="adm-image-input-row">
                        <label className="adm-upload-btn">
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleImageUpload}
                            hidden
                          />
                          Upload Image
                        </label>
                        <input
                          value={formData.image || ''}
                          onChange={(e) =>
                            setFormData({ ...formData, image: e.target.value })
                          }
                          placeholder="Or paste image URL (https://...)"
                        />
                      </div>
                    </div>

                    {/* 2 & 3. Product Name (English & Tamil) */}
                    <div className="adm-form-row">
                      <label className="adm-field">
                        <span>Product name (English)</span>
                        <input
                          required
                          value={formData.title || ''}
                          onChange={(e) => {
                            const val = e.target.value;
                            setFormData((prev) => ({ ...prev, title: val }));
                            scheduleTitleTranslate(val);
                          }}
                          placeholder="Wildflower Reserve"
                        />
                      </label>

                      <label className="adm-field">
                        <span>
                          Product name (Tamil){' '}
                          <small className="adm-auto-hint">
                            {translatingTitle ? '· Translating...' : '· Auto'}
                          </small>
                        </span>
                        <input
                          value={formData.titleTa || ''}
                          onChange={(e) => {
                            const val = e.target.value;
                            titleTaManualRef.current = Boolean(val.trim());
                            setFormData((prev) => ({ ...prev, titleTa: val }));
                          }}
                          placeholder="காட்டுப்பூ தேன்"
                        />
                      </label>
                    </div>

                    {/* 4, 5 & 6. Price, Discount Price, Display Price */}
                    <div className="adm-form-row adm-form-row-3">
                      <label className="adm-field">
                        <span>Price (₹)</span>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          required
                          value={formData.price ?? ''}
                          onChange={(e) => {
                            const nextPrice = e.target.value;
                            const p = parseFloat(nextPrice);
                            const d = parseFloat(formData.discountPrice);
                            const calc =
                              Number.isFinite(p) && p >= 0
                                ? Math.max(
                                    0,
                                    Math.round(
                                      (p - (Number.isFinite(d) && d > 0 ? d : 0)) *
                                        100
                                    ) / 100
                                  )
                                : '';
                            setFormData((prev) => ({
                              ...prev,
                              price: nextPrice,
                              displayPrice: calc === '' ? '' : String(calc),
                            }));
                          }}
                          placeholder="100"
                        />
                      </label>

                      <label className="adm-field">
                        <span>Discount Price (₹)</span>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={formData.discountPrice ?? ''}
                          onChange={(e) => {
                            const nextDiscount = e.target.value;
                            const p = parseFloat(formData.price);
                            const d = parseFloat(nextDiscount);
                            const calc =
                              Number.isFinite(p) && p >= 0
                                ? Math.max(
                                    0,
                                    Math.round(
                                      (p - (Number.isFinite(d) && d > 0 ? d : 0)) *
                                        100
                                    ) / 100
                                  )
                                : '';
                            setFormData((prev) => ({
                              ...prev,
                              discountPrice: nextDiscount,
                              displayPrice: calc === '' ? '' : String(calc),
                            }));
                          }}
                          placeholder="90"
                        />
                      </label>

                      <label className="adm-field">
                        <span>
                          Display price (₹){' '}
                          <small className="adm-auto-hint">· Auto</small>
                        </span>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          readOnly
                          value={formData.displayPrice ?? ''}
                          placeholder="10"
                        />
                      </label>
                    </div>

                    {/* 7. Description (English) */}
                    <label className="adm-field">
                      <span>Description (English)</span>
                      <textarea
                        rows={4}
                        value={formData.description || ''}
                        onChange={(e) => {
                          const val = e.target.value;
                          setFormData((prev) => ({ ...prev, description: val }));
                          scheduleDescTranslate(val);
                        }}
                        placeholder="Write product description in English..."
                      />
                    </label>

                    {/* 8. Description (Tamil) */}
                    <label className="adm-field">
                      <span>
                        Description (Tamil){' '}
                        <small className="adm-auto-hint">
                          {translatingDesc ? '· Translating...' : '· Auto'}
                        </small>
                      </span>
                      <textarea
                        rows={4}
                        value={formData.descriptionTa || ''}
                        onChange={(e) => {
                          const val = e.target.value;
                          descTaManualRef.current = Boolean(val.trim());
                          setFormData((prev) => ({
                            ...prev,
                            descriptionTa: val,
                          }));
                        }}
                        placeholder="தமிழில் தயாரிப்பு விளக்கத்தை எழுதவும்..."
                      />
                    </label>
                  </>
                ) : (
                  <>
                    <div className="adm-form-row">
                      <label className="adm-field">
                        <span>Title</span>
                        <input
                          required
                          value={formData.title || ''}
                          onChange={(e) =>
                            setFormData({ ...formData, title: e.target.value })
                          }
                          placeholder="Wildflower Reserve"
                        />
                      </label>

                      <label className="adm-field">
                        <span>Tag</span>
                        <input
                          required
                          value={formData.tag || ''}
                          onChange={(e) =>
                            setFormData({ ...formData, tag: e.target.value })
                          }
                          placeholder="Raw Honey · 350g"
                        />
                      </label>
                    </div>

                    <div className="adm-form-row">
                      <label className="adm-field">
                        <span>Price</span>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          required
                          value={formData.price ?? ''}
                          onChange={(e) =>
                            setFormData({ ...formData, price: e.target.value })
                          }
                        />
                      </label>

                      <label className="adm-field">
                        <span>Original Price</span>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={formData.originalPrice ?? ''}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              originalPrice: e.target.value,
                            })
                          }
                        />
                      </label>
                    </div>

                    <div className="adm-form-row adm-form-row-3">
                      <label className="adm-field">
                        <span>Discount Label</span>
                        <input
                          required
                          value={formData.discount || ''}
                          onChange={(e) =>
                            setFormData({ ...formData, discount: e.target.value })
                          }
                          placeholder="-25%"
                        />
                      </label>

                      <label className="adm-field">
                        <span>Stock Left</span>
                        <input
                          type="number"
                          min="0"
                          required
                          value={formData.stockLeft ?? 0}
                          onChange={(e) =>
                            setFormData({ ...formData, stockLeft: e.target.value })
                          }
                        />
                      </label>

                      <label className="adm-field">
                        <span>Total Stock</span>
                        <input
                          type="number"
                          min="1"
                          required
                          value={formData.stockTotal ?? 1}
                          onChange={(e) =>
                            setFormData({ ...formData, stockTotal: e.target.value })
                          }
                        />
                      </label>
                    </div>

                    <div className="adm-form-row">
                      <label className="adm-field">
                        <span>Image URL</span>
                        <input
                          value={formData.image || ''}
                          onChange={(e) =>
                            setFormData({ ...formData, image: e.target.value })
                          }
                          placeholder="https://..."
                        />
                      </label>

                      <label className="adm-field">
                        <span>Accent Color</span>
                        <input
                          type="color"
                          className="adm-color-input"
                          value={formData.accent || '#E89A1C'}
                          onChange={(e) =>
                            setFormData({ ...formData, accent: e.target.value })
                          }
                        />
                      </label>
                    </div>

                    <label className="adm-field">
                      <span>Description</span>
                      <textarea
                        rows={5}
                        value={formData.description || ''}
                        onChange={(e) =>
                          setFormData({ ...formData, description: e.target.value })
                        }
                        placeholder="Write a rich description for shoppers..."
                      />
                    </label>
                  </>
                )}
              </form>

              {/* Live Preview Card */}
              <aside className="adm-editor-preview-wrap" aria-label="Live preview">
                <p className="adm-preview-label">LIVE PREVIEW</p>
                <div className="adm-preview-card">
                  <div className="adm-preview-media">
                    {(modalType === 'deal' ? formData.discount : formData.badge) && (
                      <span className="adm-preview-badge">
                        {modalType === 'deal' ? formData.discount : formData.badge}
                      </span>
                    )}
                    {formData.image ? (
                      <img
                        src={formData.image}
                        alt={formData.title || 'Preview'}
                        className="adm-preview-img"
                      />
                    ) : (
                      <div className="adm-preview-placeholder">
                        Paste an Image URL to preview
                      </div>
                    )}
                  </div>
                  <div className="adm-preview-body">
                    <p className="adm-preview-tag">
                      {formData.tag || 'RAW HONEY'}
                    </p>
                    <h3 className="adm-preview-title">
                      {formData.title || 'Product Name'}
                    </h3>
                    {modalType === 'product' && formData.titleTa && (
                      <p className="adm-preview-ta">{formData.titleTa}</p>
                    )}
                    {formData.description && (
                      <p className="adm-preview-desc">{formData.description}</p>
                    )}
                    <div className="adm-preview-footer">
                      {modalType === 'product' ? (
                        <>
                          {formData.price !== '' &&
                            formData.displayPrice !== '' &&
                            Number(formData.price) >
                              Number(formData.displayPrice) && (
                              <span className="adm-strike">
                                ₹{formData.price}
                              </span>
                            )}
                          <span className="adm-preview-price">
                            ₹
                            {formData.displayPrice !== ''
                              ? formData.displayPrice
                              : formData.price || '0'}
                          </span>
                        </>
                      ) : (
                        <>
                          <span className="adm-preview-price">
                            ₹{formData.price || '0'}
                          </span>
                          {formData.originalPrice && (
                            <span className="adm-strike">
                              ₹{formData.originalPrice}
                            </span>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </aside>
            </div>
          </section>
        ) : (
        <>
        {/* Header */}
        <header className="adm-header">
          <div>
            <p className="adm-eyebrow">FUTURENATURE MANAGEMENT</p>
            <h1 className="adm-title">
              {tab === 'dashboard'
                ? 'Dashboard'
                : tab === 'deals'
                  ? 'Daily Deals'
                  : tab === 'products'
                    ? 'Products'
                    : 'Customers'}
            </h1>
          </div>

          <div className="adm-header-actions">
            {tab !== 'dashboard' && (
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={`Search ${tab}...`}
                className="adm-search"
              />
            )}
            {tab === 'deals' && (
              <button
                type="button"
                className="adm-btn-primary"
                onClick={openAddDeal}
              >
                + Add Deal
              </button>
            )}
            {tab === 'products' && (
              <button
                type="button"
                className="adm-btn-primary"
                onClick={openAddProduct}
              >
                + Add Product
              </button>
            )}
          </div>
        </header>

        {loading ? (
          <p className="adm-empty">Loading store data...</p>
        ) : tab === 'dashboard' ? (
          <div className="adm-dashboard">
            <div className="adm-stats-grid">
              <div className="adm-stat-card">
                <span className="adm-stat-label">Total Products</span>
                <span className="adm-stat-value">{products.length}</span>
              </div>
              <div className="adm-stat-card">
                <span className="adm-stat-label">Active Daily Deals</span>
                <span className="adm-stat-value">{deals.length}</span>
              </div>
              <div className="adm-stat-card">
                <span className="adm-stat-label">Customers</span>
                <span className="adm-stat-value">{customers.length}</span>
              </div>
              <div className="adm-stat-card">
                <span className="adm-stat-label">Avg. Deal Discount</span>
                <span className="adm-stat-value">{avgDiscount}%</span>
              </div>
              <div className="adm-stat-card">
                <span className="adm-stat-label">Low Stock Deals</span>
                <span className="adm-stat-value">{lowStockDeals}</span>
              </div>
            </div>

            <div className="adm-quick-grid">
              <section className="adm-panel">
                <div className="adm-panel-head">
                  <h2>Daily Deals</h2>
                  <button
                    type="button"
                    className="adm-link-btn"
                    onClick={() => setTab('deals')}
                  >
                    Manage →
                  </button>
                </div>
                <ul className="adm-mini-list">
                  {deals.slice(0, 4).map((deal) => (
                    <li key={deal.id}>
                      <span>{deal.title}</span>
                      <strong>
                        ${deal.price}{' '}
                        <small className="adm-muted">({deal.stockLeft} left)</small>
                      </strong>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="adm-panel">
                <div className="adm-panel-head">
                  <h2>Products</h2>
                  <button
                    type="button"
                    className="adm-link-btn"
                    onClick={() => setTab('products')}
                  >
                    Manage →
                  </button>
                </div>
                <ul className="adm-mini-list">
                  {products.slice(0, 4).map((p) => (
                    <li key={p.id}>
                      <span>{p.title}</span>
                      <strong>${p.price}</strong>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          </div>
        ) : tab === 'deals' ? (
          <div className="adm-table-card">
            {filteredDeals.length === 0 ? (
              <p className="adm-empty">No daily deals found.</p>
            ) : (
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Deal</th>
                    <th>Price</th>
                    <th>Discount</th>
                    <th>Stock</th>
                    <th className="adm-col-actions">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredDeals.map((deal) => (
                    <tr key={deal.id}>
                      <td>
                        <div className="adm-item-cell">
                          {deal.image && (
                            <img
                              src={deal.image}
                              alt=""
                              className="adm-thumb"
                            />
                          )}
                          <div>
                            <p className="adm-item-title">{deal.title}</p>
                            <p className="adm-item-sub">{deal.tag}</p>
                          </div>
                        </div>
                      </td>
                      <td>
                        <strong>${deal.price}</strong>{' '}
                        {deal.originalPrice > 0 && (
                          <span className="adm-strike">
                            ${deal.originalPrice}
                          </span>
                        )}
                      </td>
                      <td>
                        <span className="adm-pill">{deal.discount}</span>
                      </td>
                      <td>
                        {deal.stockLeft} / {deal.stockTotal}
                      </td>
                      <td className="adm-col-actions">
                        <button
                          type="button"
                          className="adm-btn-ghost"
                          onClick={() => openEditDeal(deal)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="adm-btn-danger"
                          onClick={() => handleDeleteDeal(deal)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        ) : tab === 'customers' ? (
          <div className="adm-table-card">
            {filteredCustomers.length === 0 ? (
              <p className="adm-empty">No customers found.</p>
            ) : (
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Email</th>
                    <th>Mobile</th>
                    <th>Joined</th>
                    <th className="adm-col-actions">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCustomers.map((cust) => (
                    <tr key={cust.id}>
                      <td>
                        <p className="adm-item-title">{cust.name}</p>
                      </td>
                      <td>{cust.email}</td>
                      <td>{cust.phone || '—'}</td>
                      <td>
                        {cust.created_at
                          ? new Date(cust.created_at).toLocaleDateString()
                          : '—'}
                      </td>
                      <td className="adm-col-actions">
                        <button
                          type="button"
                          className="adm-btn-danger"
                          onClick={() => handleDeleteCustomer(cust)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        ) : (
          <div className="adm-table-card">
            {filteredProducts.length === 0 ? (
              <p className="adm-empty">No products found.</p>
            ) : (
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Badge</th>
                    <th className="adm-col-actions">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.map((p) => (
                    <tr key={p.id}>
                      <td>
                        <div className="adm-item-cell">
                          {p.image && (
                            <img src={p.image} alt="" className="adm-thumb" />
                          )}
                          <div>
                            <p className="adm-item-title">{p.title}</p>
                            <p className="adm-item-sub">
                              {p.titleTa || p.tag || '—'}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="adm-pill">{p.category}</span>
                      </td>
                      <td>
                        <strong>₹{p.displayPrice ?? p.price}</strong>{' '}
                        {p.price > (p.displayPrice ?? p.price) && (
                          <span className="adm-strike">₹{p.price}</span>
                        )}
                      </td>
                      <td>{p.badge || '—'}</td>
                      <td className="adm-col-actions">
                        <button
                          type="button"
                          className="adm-btn-ghost"
                          onClick={() => openEditProduct(p)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="adm-btn-danger"
                          onClick={() => handleDeleteProduct(p)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
        </>
        )}
      </main>
    </div>
  );
}
