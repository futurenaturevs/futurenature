import { useEffect, useMemo, useState } from 'react';
import logo from '../../assets/logo.png';
import AdminLogin from './AdminLogin.jsx';
import {
  checkApiHealth,
  deleteCustomer,
  deleteDeal,
  deleteInquiry,
  deleteProduct,
  getStoredSession,
  loadCustomers,
  loadDeals,
  loadInquiries,
  loadProducts,
  saveDeal,
  saveProduct,
  signOutAdmin,
} from '../../data/adminStore.js';
import { PRODUCT_CATEGORIES } from '../../data/products.js';
import '../../styles/admin.css';

const EMPTY_PRODUCT = {
  id: '',
  category: 'raw',
  tag: '',
  title: '',
  price: '',
  originalPrice: '',
  badge: '',
  origin: '',
  notes: '',
  description: '',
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

export default function AdminApp({ onBackToStore }) {
  const [session, setSession] = useState(getStoredSession);
  const [tab, setTab] = useState('dashboard'); // 'dashboard' | 'deals' | 'products' | 'inquiries' | 'customers'
  const [products, setProducts] = useState([]);
  const [deals, setDeals] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [inquiryFilter, setInquiryFilter] = useState('web3forms'); // 'web3forms' | 'all'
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

  // Reply modal state
  const [replyInquiry, setReplyInquiry] = useState(null);
  const [replyText, setReplyText] = useState('');

  const showNotice = (msg) => {
    setNotice(msg);
    setTimeout(() => setNotice(''), 2600);
  };

  useEffect(() => {
    if (!session) return;
    let cancelled = false;
    setLoading(true);
    Promise.allSettled([
      loadProducts(),
      loadDeals(),
      loadInquiries(session.accessToken),
      loadCustomers(session.accessToken),
    ])
      .then(([pRes, dRes, iRes, cRes]) => {
        if (cancelled) return;
        if (pRes.status === 'fulfilled') setProducts(pRes.value);
        if (dRes.status === 'fulfilled') setDeals(dRes.value);
        if (iRes.status === 'fulfilled') setInquiries(iRes.value);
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

  const filteredInquiries = useMemo(() => {
    const base =
      inquiryFilter === 'web3forms'
        ? inquiries.filter((i) => (i.source || '').toLowerCase() === 'web3forms')
        : inquiries;
    const q = search.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (i) =>
        (i.name || '').toLowerCase().includes(q) ||
        (i.email || '').toLowerCase().includes(q) ||
        (i.phone || '').toLowerCase().includes(q) ||
        (i.message || '').toLowerCase().includes(q)
    );
  }, [inquiries, inquiryFilter, search]);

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
    setIsNewItem(true);
    setFormData({ ...EMPTY_PRODUCT });
    setModalType('product');
  };

  const openEditProduct = (product) => {
    setIsNewItem(false);
    setFormData({
      ...EMPTY_PRODUCT,
      ...product,
      originalPrice: product.originalPrice ?? '',
      badge: product.badge ?? '',
    });
    setModalType('product');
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
        const record = {
          ...formData,
          id: isNewItem ? makeId('prod', formData.title) : formData.id,
          price: Number(formData.price) || 0,
          originalPrice: formData.originalPrice
            ? Number(formData.originalPrice)
            : null,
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

  const handleDeleteInquiry = async (inq) => {
    if (!window.confirm(`Delete inquiry from "${inq.name}"?`)) return;
    try {
      const updated = await deleteInquiry(inq.id, session.accessToken);
      setInquiries(updated);
      showNotice('Inquiry deleted.');
    } catch (err) {
      showNotice(err.message || 'Delete failed.');
    }
  };

  const openReply = (inq) => {
    setReplyInquiry(inq);
    setReplyText(
      `Hi ${inq.name || 'there'},\n\nThank you for contacting FutureNature! `
    );
  };

  const buildMailtoHref = (inq, body) => {
    const subject = encodeURIComponent('Re: Your Inquiry — FutureNature');
    const encodedBody = encodeURIComponent(body || '');
    return `mailto:${inq.email}?subject=${subject}&body=${encodedBody}`;
  };

  const buildWhatsAppHref = (inq, body) => {
    const digits = String(inq.phone || '').replace(/\D/g, '');
    if (!digits) return '';
    const fullNumber = digits.length === 10 ? `91${digits}` : digits;
    return `https://wa.me/${fullNumber}?text=${encodeURIComponent(body || '')}`;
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
            className={`adm-nav-btn${tab === 'inquiries' ? ' is-active' : ''}`}
            onClick={() => {
              setTab('inquiries');
              setSearch('');
            }}
          >
            Inquiries
            <span className="adm-count">{inquiries.length}</span>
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
                    : tab === 'inquiries'
                      ? 'Web3Forms Inquiries'
                      : 'Customers'}
            </h1>
          </div>

          <div className="adm-header-actions">
            {tab === 'inquiries' && (
              <div className="adm-filter-group" role="tablist" aria-label="Filter inquiries">
                <button
                  type="button"
                  role="tab"
                  aria-selected={inquiryFilter === 'web3forms'}
                  className={`adm-filter-pill${inquiryFilter === 'web3forms' ? ' is-active' : ''}`}
                  onClick={() => setInquiryFilter('web3forms')}
                >
                  Web3Forms
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={inquiryFilter === 'all'}
                  className={`adm-filter-pill${inquiryFilter === 'all' ? ' is-active' : ''}`}
                  onClick={() => setInquiryFilter('all')}
                >
                  All
                </button>
              </div>
            )}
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
                <span className="adm-stat-label">Web3Forms Mails</span>
                <span className="adm-stat-value">
                  {inquiries.filter((i) => (i.source || '').toLowerCase() === 'web3forms').length}
                </span>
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
        ) : tab === 'inquiries' ? (
          <div className="adm-table-card">
            {filteredInquiries.length === 0 ? (
              <p className="adm-empty">
                No {inquiryFilter === 'web3forms' ? 'Web3Forms ' : ''}inquiries
                yet.
              </p>
            ) : (
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Sender</th>
                    <th>Mobile</th>
                    <th>Message</th>
                    <th>Source</th>
                    <th>Date</th>
                    <th className="adm-col-actions">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredInquiries.map((inq) => (
                    <tr key={inq.id}>
                      <td>
                        <p className="adm-item-title">{inq.name}</p>
                        <p className="adm-item-sub">{inq.email}</p>
                      </td>
                      <td>{inq.phone || '—'}</td>
                      <td style={{ maxWidth: '22rem' }}>{inq.message}</td>
                      <td>
                        <span className="adm-pill">{inq.source || 'web3forms'}</span>
                      </td>
                      <td>
                        {inq.created_at
                          ? new Date(inq.created_at).toLocaleDateString()
                          : '—'}
                      </td>
                      <td className="adm-col-actions">
                        <button
                          type="button"
                          className="adm-btn-ghost"
                          onClick={() => openReply(inq)}
                        >
                          Reply
                        </button>
                        <button
                          type="button"
                          className="adm-btn-danger"
                          onClick={() => handleDeleteInquiry(inq)}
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
                            <p className="adm-item-sub">{p.tag}</p>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="adm-pill">{p.category}</span>
                      </td>
                      <td>
                        <strong>${p.price}</strong>{' '}
                        {p.originalPrice && (
                          <span className="adm-strike">${p.originalPrice}</span>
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
      </main>

      {/* Reply to Inquiry Modal */}
      {replyInquiry && (
        <div
          className="adm-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`Reply to ${replyInquiry.name}`}
          onClick={() => setReplyInquiry(null)}
        >
          <div className="adm-modal" onClick={(e) => e.stopPropagation()}>
            <div className="adm-modal-head">
              <h2>Reply to {replyInquiry.name}</h2>
              <button
                type="button"
                className="adm-modal-close"
                aria-label="Close"
                onClick={() => setReplyInquiry(null)}
              >
                ×
              </button>
            </div>

            <div className="adm-reply-meta">
              <p>
                <strong>Email:</strong> {replyInquiry.email}
              </p>
              {replyInquiry.phone && (
                <p>
                  <strong>Mobile:</strong> {replyInquiry.phone}
                </p>
              )}
              <blockquote className="adm-reply-quote">
                {replyInquiry.message}
              </blockquote>
            </div>

            <label className="adm-field">
              <span>Your Reply</span>
              <textarea
                rows={5}
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Write your reply..."
              />
            </label>

            <div className="adm-modal-actions adm-reply-actions">
              <button
                type="button"
                className="adm-btn-ghost"
                onClick={() => setReplyInquiry(null)}
              >
                Close
              </button>
              {replyInquiry.phone && (
                <a
                  href={buildWhatsAppHref(replyInquiry, replyText)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="adm-btn-wa"
                >
                  Reply via WhatsApp ↗
                </a>
              )}
              <a
                href={buildMailtoHref(replyInquiry, replyText)}
                className="adm-btn-primary"
                style={{ textDecoration: 'none' }}
              >
                Reply via Email ↗
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Modal */}
      {modalType && (
        <div
          className="adm-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setModalType(null)}
        >
          <div className="adm-modal" onClick={(e) => e.stopPropagation()}>
            <div className="adm-modal-head">
              <h2>
                {isNewItem ? 'Add' : 'Edit'}{' '}
                {modalType === 'deal' ? 'Daily Deal' : 'Product'}
              </h2>
              <button
                type="button"
                className="adm-modal-close"
                aria-label="Close"
                onClick={() => setModalType(null)}
              >
                ×
              </button>
            </div>

            <form className="adm-modal-form" onSubmit={handleSave}>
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
                  <span>Price ($)</span>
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
                  <span>Original Price ($)</span>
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

              {modalType === 'product' ? (
                <div className="adm-form-row">
                  <label className="adm-field">
                    <span>Category</span>
                    <select
                      value={formData.category || 'raw'}
                      onChange={(e) =>
                        setFormData({ ...formData, category: e.target.value })
                      }
                    >
                      {PRODUCT_CATEGORIES.filter((c) => c.id !== 'all').map(
                        (cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.label}
                          </option>
                        )
                      )}
                    </select>
                  </label>

                  <label className="adm-field">
                    <span>Badge (optional)</span>
                    <input
                      value={formData.badge || ''}
                      onChange={(e) =>
                        setFormData({ ...formData, badge: e.target.value })
                      }
                      placeholder="Bestseller"
                    />
                  </label>
                </div>
              ) : (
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
              )}

              <label className="adm-field">
                <span>Image URL (optional)</span>
                <input
                  value={formData.image || ''}
                  onChange={(e) =>
                    setFormData({ ...formData, image: e.target.value })
                  }
                  placeholder="https://... or leave blank"
                />
              </label>

              <label className="adm-field">
                <span>Description</span>
                <textarea
                  rows={3}
                  value={formData.description || ''}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  placeholder="Short description..."
                />
              </label>

              <div className="adm-modal-actions">
                <button
                  type="button"
                  className="adm-btn-ghost"
                  onClick={() => setModalType(null)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="adm-btn-primary"
                  disabled={saving}
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
