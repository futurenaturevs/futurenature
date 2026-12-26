import { useCallback, useEffect, useState } from 'react';
import Navbar from './Navbar.jsx';
import HoneyPourCanvas from './HoneyPourCanvas.jsx';
import DailyDeals from './DailyDeals.jsx';
import WhatsAppBanner from './WhatsAppBanner.jsx';
import HarvestGallery from './HarvestGallery.jsx';
import ProcessSection from './ProcessSection.jsx';
import Footer from './Footer.jsx';
import BackToTop from './BackToTop.jsx';
import { HONEY_VARIETIES } from '../data/varieties.js';
import '../styles/home.css';

export default function Home({
  splashDone = true,
  bagCount = 0,
  cartItems = [],
  onAddToBag,
  onUpdateCartQty,
  onNavigate,
}) {
  const [titleLoaded, setTitleLoaded] = useState(false);

  const handleAddToBag = useCallback(
    (deal, qty = 1) => {
      if (onAddToBag) onAddToBag(deal, qty);
    },
    [onAddToBag]
  );

  const scrollToDeals = useCallback(() => {
    const el = document.getElementById('daily-deals');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  }, []);

  // Trigger title slide-up reveal once splash finishes
  useEffect(() => {
    if (!splashDone) return;
    const raf = requestAnimationFrame(() => {
      setTitleLoaded(true);
    });
    return () => cancelAnimationFrame(raf);
  }, [splashDone]);

  const activeVariety = HONEY_VARIETIES[0];

  useEffect(() => {
    document.documentElement.style.setProperty(
      '--accent-color',
      activeVariety.accent
    );
  }, [activeVariety.accent]);

  return (
    <div className="meli-page">
      <section className="meli-hero" id="home">
        <HoneyPourCanvas variety={activeVariety} shouldPlay={splashDone} />

        <Navbar
          currentPage="home"
          bagCount={bagCount}
          onNavigate={onNavigate}
        />

      <section className="meli-copy" aria-live="polite">
        <div className="copy-clip">
          <p className="meli-eyebrow">{activeVariety.eyebrow}</p>
        </div>

        <div className="copy-clip title-clip">
          <h1 className={`meli-title${titleLoaded ? ' is-loaded' : ''}`}>
            Honey
          </h1>
        </div>

        <div className="copy-clip">
          <p className="meli-subtitle">{activeVariety.subtitle}</p>
        </div>

        <div className="copy-clip paragraph-clip">
          <p className="meli-paragraph">{activeVariety.paragraph}</p>
        </div>

        <button type="button" className="meli-cta" onClick={scrollToDeals}>
          Shop now
        </button>
      </section>
      </section>

      <DailyDeals
        cartItems={cartItems}
        onAddToBag={handleAddToBag}
        onUpdateCartQty={onUpdateCartQty}
      />
      <WhatsAppBanner />
      <HarvestGallery />
      <ProcessSection />
      <Footer onNavigate={onNavigate} />
      <BackToTop />
    </div>
  );
}
