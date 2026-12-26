import { useEffect } from 'react';
import '../styles/cart-drawer.css';

export default function CartDrawer({
  open,
  items,
  onClose,
  onUpdateQty,
  onRemove,
  onClear,
}) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const totalCount = items.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const totalSavings = items.reduce((sum, item) => {
    if (item.originalPrice && item.originalPrice > item.price) {
      return sum + (item.originalPrice - item.price) * item.qty;
    }
    return sum;
  }, 0);

  const buildWhatsAppOrderUrl = () => {
    const lines = [
      'Hi FutureNature! I would like to place an order:',
      '',
      ...items.map(
        (item, idx) =>
          `${idx + 1}. ${item.title}${item.size ? ` (${item.size})` : ''} × ${item.qty} — ₹${item.price * item.qty}`
      ),
      '',
      `Total: ₹${subtotal}`,
    ];
    return `https://wa.me/917418187578?text=${encodeURIComponent(lines.join('\n'))}`;
  };

  return (
    <div
      className="cart-drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping cart"
      onClick={onClose}
    >
      <aside className="cart-drawer" onClick={(e) => e.stopPropagation()}>
        <header className="cart-drawer-head">
          <div>
            <p className="cart-eyebrow">YOUR CART</p>
            <h2 className="cart-title">
              Cart <span className="cart-count-pill">{totalCount}</span>
            </h2>
          </div>

          <button
            type="button"
            className="cart-close-btn"
            aria-label="Close cart"
            onClick={onClose}
          >
            ×
          </button>
        </header>

        {items.length === 0 ? (
          <div className="cart-empty">
            <span className="cart-empty-icon" aria-hidden="true">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="9" cy="20" r="1.4" />
                <circle cx="17" cy="20" r="1.4" />
                <path d="M3 4h2.5l2.2 10.5a1 1 0 0 0 1 .8h8.9a1 1 0 0 0 1-.8L20 7H6.2" />
              </svg>
            </span>
            <h3>Your cart is empty</h3>
            <p>Add raw honey jars or daily deals to begin your order.</p>
            <button type="button" className="cart-continue-btn" onClick={onClose}>
              Continue Shopping
            </button>
          </div>
        ) : (
          <>
            <ul className="cart-items-list">
              {items.map((item) => (
                <li key={item.key} className="cart-item">
                  <div className="cart-item-media">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.title}
                        className="cart-item-img"
                      />
                    ) : (
                      <div className="cart-item-fallback">Honey</div>
                    )}
                  </div>

                  <div className="cart-item-info">
                    <div className="cart-item-top">
                      <div>
                        <h3 className="cart-item-title">{item.title}</h3>
                        {item.titleTa && (
                          <p className="cart-item-ta">{item.titleTa}</p>
                        )}
                        {item.size && (
                          <p className="cart-item-size">Size: {item.size}</p>
                        )}
                      </div>
                      <button
                        type="button"
                        className="cart-item-remove"
                        aria-label={`Remove ${item.title}`}
                        onClick={() => onRemove(item.key)}
                      >
                        ×
                      </button>
                    </div>

                    <div className="cart-item-bottom">
                      <div className="cart-stepper" aria-label={`Quantity for ${item.title}`}>
                        <button
                          type="button"
                          aria-label="Decrease quantity"
                          onClick={() => onUpdateQty(item.key, item.qty - 1)}
                        >
                          −
                        </button>
                        <span>{item.qty}</span>
                        <button
                          type="button"
                          aria-label="Increase quantity"
                          onClick={() => onUpdateQty(item.key, item.qty + 1)}
                        >
                          +
                        </button>
                      </div>

                      <div className="cart-item-prices">
                        {item.originalPrice && item.originalPrice > item.price && (
                          <span className="cart-item-strike">
                            ₹{item.originalPrice * item.qty}
                          </span>
                        )}
                        <strong className="cart-item-price">
                          ₹{item.price * item.qty}
                        </strong>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <footer className="cart-drawer-foot">
              <div className="cart-summary-row">
                <span>Subtotal ({totalCount} items)</span>
                <strong className="cart-subtotal">₹{subtotal}</strong>
              </div>
              {totalSavings > 0 && (
                <div className="cart-savings-row">
                  <span>Total savings</span>
                  <span>−₹{totalSavings}</span>
                </div>
              )}

              <a
                href={buildWhatsAppOrderUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="cart-wa-checkout"
              >
                Order via WhatsApp →
              </a>

              <button
                type="button"
                className="cart-clear-btn"
                onClick={onClear}
              >
                Clear Cart
              </button>
            </footer>
          </>
        )}
      </aside>
    </div>
  );
}
