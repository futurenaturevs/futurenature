import { useEffect } from 'react';
import Navbar from './Navbar.jsx';
import AboutGallery from './AboutGallery.jsx';
import PurityCertCard from './PurityCertCard.jsx';
import AboutJourney from './AboutJourney.jsx';
import WhatsAppBanner from './WhatsAppBanner.jsx';
import Footer from './Footer.jsx';
import processAlchemy from '../assets/process-alchemy.jpg';
import '../styles/home.css';
import '../styles/about-page.css';

export default function AboutPage({ bagCount = 0, onNavigate }) {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  return (
    <div className="about-page">
      <Navbar
        currentPage="about"
        bagCount={bagCount}
        onNavigate={onNavigate}
        isStatic
      />

      <main className="about-main">
        {/* Centered Editorial Hero */}
        <section className="about-hero">
          <p className="about-eyebrow">EST. 2024 • TAMIL NADU</p>
          <h1 className="about-title">
            Preserving
            <br />
            <em>Nature&apos;s Soul</em>
          </h1>
          <span className="about-v-divider" aria-hidden="true" />
          <p className="about-lead">
            An artisan journey from the wildflowers of the Western Ghats to the
            sanctuary of your home.
          </p>
        </section>

        {/* The Keeper's Note Overlapping Container */}
        <section
          className="about-keeper-section"
          aria-labelledby="keeper-note-heading"
        >
          <div className="about-keeper-layout">
            <div className="about-keeper-media">
              <img
                src={processAlchemy}
                alt="Beekeeper tending wooden beehives in golden sunlight"
                className="about-keeper-img"
              />
            </div>

            <article className="about-keeper-card">
              <p className="about-keeper-eyebrow">THE KEEPER&apos;S NOTE</p>
              <h2 id="keeper-note-heading" className="about-keeper-name">
                Vidhya Sri
              </h2>
              <p className="about-keeper-role">FOUNDER &amp; HEAD BEEKEEPER</p>
              <span className="about-keeper-rule" aria-hidden="true" />

              <p className="about-keeper-text about-keeper-dropcap">
                Honey is the only food on the planet that never spoils. It is
                nature&apos;s way of preserving energy. My mission isn&apos;t
                just to harvest it, but to protect the tiny architects who build
                it.
              </p>
              <p className="about-keeper-text">
                At FutureNature, we stepped away from industrial farming. We
                embraced the wild. Every jar you hold is a result of ethical
                patience harvested only when the bees have stored enough for
                themselves.
              </p>

              <p className="about-keeper-sign">— Vidhya Sri</p>
            </article>
          </div>
        </section>

        {/* Order via WhatsApp Banner */}
        <WhatsAppBanner />

        {/* Apiary Gallery */}
        <AboutGallery />

        {/* Combined Promise & Process Journey */}
        <AboutJourney />

        {/* Government Certified Purity (FSSAI) Card */}
        <PurityCertCard />
      </main>

      <Footer onNavigate={onNavigate} />
    </div>
  );
}
