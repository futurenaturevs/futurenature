import { useEffect, useMemo, useRef, useState } from 'react';
import Navbar from './Navbar.jsx';
import Footer from './Footer.jsx';
import { PRODUCT_CATEGORIES, SIZE_OPTIONS } from '../data/products.js';
import { getCachedProducts, loadProducts } from '../data/adminStore.js';
import '../styles/home.css';
import '../styles/products-page.css';

const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
];

export default function ProductsPage({
  bagCount = 0,
  cartItems = [],
  onAddToBag,
  onUpdateCartQty,
  onNavigate,
}) {
  const [products, setProducts] = useState(getCachedProducts);
  const [loadingProducts, setLoadingProducts] = useState(
    () => getCachedProducts().length === 0
  );
  const [category, setCategory] = useState('all');
  const [sortBy, setSortBy] = useState('featured');
  const [sortOpen, setSortOpen] = useState(false);
  const sortRef = useRef(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [sizeIndex, setSizeIndex] = useState(1); // 350g default
  const [qty, setQty] = useState(1);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    let cancelled = false;
    loadProducts()
      .then((rows) => {
        if (!cancelled) setProducts(rows);
      })
      .catch(() => {
        // Keep cached products if offline / waking up
      })
      .finally(() => {
        if (!cancelled) setLoadingProducts(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Close Sort dropdown on outside click or Escape
  useEffect(() => {
    if (!sortOpen) return undefined;
    const handleClickOutside = (e) => {
      if (sortRef.current && !sortRef.current.contains(e.target)) {
        setSortOpen(false);
      }
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') setSortOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, [sortOpen]);

  // Close Quick View on Escape
  useEffect(() => {
    if (!selectedProduct) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') setSelectedProduct(null);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [selectedProduct]);

  const filteredProducts = useMemo(() => {
    const list =
      category === 'all'
        ? products
        : products.filter((item) => item.category === category);

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return list;
  }, [products, category, sortBy]);

  const getQtyInCart = (productId) => {
    const found = cartItems.find((item) => item.key === String(productId));
    return found ? found.qty : 0;
  };

  const handleAdd = (product, amount = 1, size = '') => {
    if (onAddToBag) onAddToBag(product, amount, size);
  };

  const openProductView = (product) => {
    setSelectedProduct(product);
    setSizeIndex(1);
    setQty(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const getDisplayPrice = (product) => {
    if (!product) return 0;
    return product.displayPrice != null && product.displayPrice !== ''
      ? Number(product.displayPrice)
      : Number(product.price) || 0;
  };

  const getOriginalPrice = (product) => {
    if (!product) return null;
    const display = getDisplayPrice(product);
    const base = Number(product.price) || 0;
    if (base > display) return base;
    if (product.originalPrice && Number(product.originalPrice) > display) {
      return Number(product.originalPrice);
    }
    return null;
  };

  const modalPrice = selectedProduct
    ? Math.round(getDisplayPrice(selectedProduct) * SIZE_OPTIONS[sizeIndex].multiplier)
    : 0;

  return (
    <div className="products-page">
      <Navbar
        currentPage="products"
        bagCount={bagCount}
        onNavigate={onNavigate}
        isStatic
      />

      <main className="products-main">
        {/* Centered Editorial Header */}
        <header className="products-hero">
          <div className="products-clip">
            <p className="products-eyebrow">SMALL-BATCH COLLECTION</p>
          </div>
          <div className="products-clip">
            <h1 className="products-title">
              Our <em>Honey</em> Collection
            </h1>
          </div>
          <span className="products-rule" aria-hidden="true" />
          <p className="products-lead">
            Raw, unfiltered harvests crafted slowly by nature — straight from
            our hives to your table.
          </p>
        </header>
        {/* Controls Bar */}
        <div className="products-controls">
          <div
            className="products-filters"
            role="tablist"
            aria-label="Filter products by category"
          >
            {PRODUCT_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={category === cat.id}
                className={`products-filter-btn${category === cat.id ? ' is-active' : ''}`}
                onClick={() => setCategory(cat.id)}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="products-sort-wrap" ref={sortRef}>
            <span className="products-sort-label" id="products-sort-label">
              Sort
            </span>
            <div className="products-sort-dropdown">
              <button
                type="button"
                className={`products-sort-trigger${sortOpen ? ' is-open' : ''}`}
                aria-haspopup="listbox"
                aria-expanded={sortOpen}
                aria-labelledby="products-sort-label"
                onClick={() => setSortOpen((open) => !open)}
              >
                <span>
                  {SORT_OPTIONS.find((opt) => opt.value === sortBy)?.label}
                </span>
                <svg
                  className="products-sort-chevron"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>

              {sortOpen && (
                <ul
                  className="products-sort-menu"
                  role="listbox"
                  aria-labelledby="products-sort-label"
                >
                  {SORT_OPTIONS.map((opt) => {
                    const isSelected = opt.value === sortBy;
                    return (
                      <li key={opt.value} role="option" aria-selected={isSelected}>
                        <button
                          type="button"
                          className={`products-sort-option${isSelected ? ' is-selected' : ''}`}
                          onClick={() => {
                            setSortBy(opt.value);
                            setSortOpen(false);
                          }}
                        >
                          <span>{opt.label}</span>
                          {isSelected && (
                            <span className="products-sort-check" aria-hidden="true">
                              ✓
                            </span>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
        </div>

        {/* Animated Product Grid */}
        <div className="products-grid" key={`${category}-${sortBy}`}>
          {loadingProducts ? (
            <p style={{ gridColumn: '1 / -1', textAlign: 'center', opacity: 0.7 }}>
              Loading products...
            </p>
          ) : filteredProducts.length === 0 ? (
            <p style={{ gridColumn: '1 / -1', textAlign: 'center', opacity: 0.7 }}>
              No products available right now.
            </p>
          ) : filteredProducts.map((product, index) => {
            const qtyInCart = getQtyInCart(product.id);
            const displayPrice = getDisplayPrice(product);
            const originalPrice = getOriginalPrice(product);
            return (
              <article
                key={product.id}
                className="prod-card prod-card--clickable"
                style={{ '--card-delay': `${index * 65}ms` }}
                onClick={() => openProductView(product)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openProductView(product);
                  }
                }}
              >
                <div className="prod-image-wrap">
                  {product.badge && (
                    <span className="prod-badge">{product.badge}</span>
                  )}
                  <img
                    src={product.image}
                    alt={product.imageAlt || product.title}
                    className="prod-image"
                    loading="lazy"
                  />
                </div>

                <div className="prod-body">
                  {product.tag && <p className="prod-tag">{product.tag}</p>}
                  <h2 className="prod-title">{product.title}</h2>
                  {product.titleTa && (
                    <p className="prod-title-ta">{product.titleTa}</p>
                  )}

                  <div className="prod-footer">
                    <div className="prod-pricing">
                      <span className="prod-price">₹{displayPrice}</span>
                      {originalPrice && (
                        <span className="prod-original">₹{originalPrice}</span>
                      )}
                    </div>

                    {qtyInCart > 0 ? (
                      <div
                        className="card-qty-stepper"
                        aria-label={`Quantity for ${product.title}`}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          aria-label="Decrease quantity"
                          onClick={(e) => {
                            e.stopPropagation();
                            onUpdateCartQty?.(String(product.id), qtyInCart - 1);
                          }}
                        >
                          −
                        </button>
                        <span>{qtyInCart}</span>
                        <button
                          type="button"
                          aria-label="Increase quantity"
                          onClick={(e) => {
                            e.stopPropagation();
                            onUpdateCartQty?.(String(product.id), qtyInCart + 1);
                          }}
                        >
                          +
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        className="prod-cta"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAdd(product, 1);
                        }}
                      >
                        Add to Cart
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </main>

      {/* Full-Screen Product Detail View */}
      {selectedProduct && (
        <div
          className="prod-fullview"
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-detail-title"
        >
          <div className="prod-fullview-topbar">
            <button
              type="button"
              className="prod-fullview-back"
              onClick={() => setSelectedProduct(null)}
            >
              ← Back to Products
            </button>
            <button
              type="button"
              className="prod-fullview-close"
              aria-label="Close product view"
              onClick={() => setSelectedProduct(null)}
            >
              ×
            </button>
          </div>

          <div className="prod-fullview-grid">
            <div className="prod-fullview-media">
              <img
                src={selectedProduct.image}
                alt={selectedProduct.imageAlt || selectedProduct.title}
                className="prod-fullview-img"
              />
            </div>

            <div className="prod-fullview-content">
              {(selectedProduct.tag || selectedProduct.origin) && (
                <p className="prod-modal-tag">
                  {[selectedProduct.tag, selectedProduct.origin]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
              )}
              <h2 id="product-detail-title" className="prod-fullview-title">
                {selectedProduct.title}
              </h2>
              {selectedProduct.titleTa && (
                <p className="prod-fullview-title-ta">
                  {selectedProduct.titleTa}
                </p>
              )}

              <div className="prod-fullview-pricing">
                <span className="prod-fullview-price">₹{modalPrice}</span>
                {getOriginalPrice(selectedProduct) && (
                  <span className="prod-fullview-original">
                    ₹
                    {Math.round(
                      getOriginalPrice(selectedProduct) *
                        SIZE_OPTIONS[sizeIndex].multiplier
                    )}
                  </span>
                )}
              </div>

              {selectedProduct.description && (
                <p className="prod-fullview-desc">
                  {selectedProduct.description}
                </p>
              )}
              {selectedProduct.descriptionTa && (
                <p className="prod-fullview-desc-ta">
                  {selectedProduct.descriptionTa}
                </p>
              )}

              <p className="prod-modal-label">Select jar size</p>
              <div className="prod-size-row">
                {SIZE_OPTIONS.map((opt, idx) => (
                  <button
                    key={opt.label}
                    type="button"
                    className={`prod-size-btn${idx === sizeIndex ? ' is-active' : ''}`}
                    onClick={() => setSizeIndex(idx)}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <div className="prod-modal-actions">
                <div className="prod-qty">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                  >
                    −
                  </button>
                  <span>{qty}</span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => setQty((q) => q + 1)}
                  >
                    +
                  </button>
                </div>

                <button
                  type="button"
                  className="prod-modal-add"
                  onClick={() => {
                    handleAdd(
                      {
                        ...selectedProduct,
                        displayPrice: modalPrice,
                        price: getOriginalPrice(selectedProduct)
                          ? Math.round(
                              getOriginalPrice(selectedProduct) *
                                SIZE_OPTIONS[sizeIndex].multiplier
                            )
                          : modalPrice,
                      },
                      qty,
                      SIZE_OPTIONS[sizeIndex].label
                    );
                    setSelectedProduct(null);
                  }}
                >
                  Add to Cart — ₹{modalPrice * qty}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <Footer onNavigate={onNavigate} />
    </div>
  );
}
