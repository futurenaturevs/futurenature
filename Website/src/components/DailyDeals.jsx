import { useEffect, useState } from 'react';
import { getCachedDeals, loadDeals } from '../data/adminStore.js';
import '../styles/daily-deals.css';

function getTimeLeftToday() {
  const now = new Date();
  const end = new Date(now);
  end.setHours(23, 59, 59, 999);
  const diff = Math.max(0, Math.floor((end - now) / 1000));
  const hours = String(Math.floor(diff / 3600)).padStart(2, '0');
  const minutes = String(Math.floor((diff % 3600) / 60)).padStart(2, '0');
  const seconds = String(diff % 60).padStart(2, '0');
  return { hours, minutes, seconds };
}

export default function DailyDeals({
  cartItems = [],
  onAddToBag,
  onUpdateCartQty,
}) {
  const [deals, setDeals] = useState(getCachedDeals);
  const [loading, setLoading] = useState(() => getCachedDeals().length === 0);
  const [timeLeft, setTimeLeft] = useState(getTimeLeftToday);

  useEffect(() => {
    let cancelled = false;
    loadDeals()
      .then((rows) => {
        if (!cancelled) setDeals(rows);
      })
      .catch(() => {
        // Keep cached deals if offline / waking up
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(getTimeLeftToday());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const getQtyInCart = (dealId) => {
    const found = cartItems.find((item) => item.key === String(dealId));
    return found ? found.qty : 0;
  };

  const handleAdd = (deal) => {
    if (onAddToBag) onAddToBag(deal, 1);
  };

  return (
    <section
      className="deals-section"
      id="daily-deals"
      aria-labelledby="daily-deals-heading"
    >
      <div className="deals-inner">
        <header className="deals-header">
          <div className="deals-heading-group">
            <p className="deals-eyebrow">SMALL-BATCH HARVEST OFFERS</p>
            <h2 id="daily-deals-heading" className="deals-title">
              Daily Deals
            </h2>
          </div>

          <div className="deals-countdown-wrap" aria-label="Time remaining for today's deals">
            <span className="deals-countdown-label">Ends in</span>
            <div className="deals-countdown">
              <span className="deals-time-box">{timeLeft.hours}</span>
              <span className="deals-time-sep">:</span>
              <span className="deals-time-box">{timeLeft.minutes}</span>
              <span className="deals-time-sep">:</span>
              <span className="deals-time-box">{timeLeft.seconds}</span>
            </div>
          </div>
        </header>

        <div className="deals-grid">
          {loading ? (
            <p className="deals-empty" style={{ gridColumn: '1 / -1', opacity: 0.7 }}>
              Loading daily deals...
            </p>
          ) : deals.length === 0 ? (
            <p className="deals-empty" style={{ gridColumn: '1 / -1', opacity: 0.7 }}>
              No daily deals available right now.
            </p>
          ) : deals.map((deal) => {
            const qtyInCart = getQtyInCart(deal.id);
            const stockPct = Math.max(
              10,
              Math.round((deal.stockLeft / deal.stockTotal) * 100)
            );

            return (
              <article key={deal.id} className="deal-card">
                <div className="deal-image-wrap">
                  <span className="deal-badge">{deal.discount}</span>
                  <img
                    src={deal.image}
                    alt={deal.imageAlt}
                    className="deal-image"
                    loading="lazy"
                  />
                </div>

                <div className="deal-body">
                  <p className="deal-tag">{deal.tag}</p>
                  <h3 className="deal-title">{deal.title}</h3>

                  <div className="deal-stock">
                    <div className="deal-stock-track">
                      <span
                        className="deal-stock-fill"
                        style={{
                          width: `${stockPct}%`,
                          backgroundColor: deal.accent,
                        }}
                      />
                    </div>
                    <span className="deal-stock-text">
                      {deal.stockLeft} jars left
                    </span>
                  </div>

                  <div className="deal-footer">
                    <div className="deal-pricing">
                      <span className="deal-price">₹{deal.price}</span>
                      {deal.originalPrice > deal.price && (
                        <span className="deal-original-price">
                          ₹{deal.originalPrice}
                        </span>
                      )}
                    </div>

                    {qtyInCart > 0 ? (
                      <div
                        className="card-qty-stepper"
                        aria-label={`Quantity for ${deal.title}`}
                      >
                        <button
                          type="button"
                          aria-label="Decrease quantity"
                          onClick={() =>
                            onUpdateCartQty?.(String(deal.id), qtyInCart - 1)
                          }
                        >
                          −
                        </button>
                        <span>{qtyInCart}</span>
                        <button
                          type="button"
                          aria-label="Increase quantity"
                          onClick={() =>
                            onUpdateCartQty?.(String(deal.id), qtyInCart + 1)
                          }
                        >
                          +
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        className="deal-cta"
                        onClick={() => handleAdd(deal)}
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
      </div>
    </section>
  );
}
