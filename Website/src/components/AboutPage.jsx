import { useEffect } from 'react';
import Navbar from './Navbar.jsx';
import AboutGallery from './AboutGallery.jsx';
import PurityCertCard from './PurityCertCard.jsx';
import ProcessSection from './ProcessSection.jsx';
import WhatsAppBanner from './WhatsAppBanner.jsx';
import Footer from './Footer.jsx';
import processAlchemy from '../assets/process-alchemy.jpg';
import '../styles/home.css';
import '../styles/about-page.css';

const STATS = [
  { value: '100%', label: 'Raw & Unheated' },
  { value: '40+', label: 'Partner Hives' },
  { value: '0', label: 'Added Sugars' },
  { value: '3', label: 'Seasonal Harvests' },
];

const VALUES = [
  {
    number: '01',
    title: 'Unheated Purity',
    text: 'Every batch is cold-extracted and gently strained so natural pollen, live enzymes, and delicate floral notes remain intact.',
  },
  {
    number: '02',
    title: 'Ethical Beekeeping',
    text: 'We always leave abundant honey stores for our colonies, placing bee health and biodiversity ahead of harvest volume.',
  },
  {
    number: '03',
    title: 'Small-Batch Care',
    text: 'Bottled seasonally in glass jars directly from single-origin apiaries — traceable, honest, and slow by nature.',
  },
];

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

        {/* Government Certified Purity (FSSAI) Card */}
        <PurityCertCard />

        {/* Stats Strip */}
        <section className="about-stats" aria-label="FutureNature highlights">
          {STATS.map((stat) => (
            <div key={stat.label} className="about-stat-item">
              <span className="about-stat-value">{stat.value}</span>
              <span className="about-stat-label">{stat.label}</span>
            </div>
          ))}
        </section>

        {/* Values */}
        <section className="about-values" aria-labelledby="values-heading">
          <div className="about-values-header">
            <p className="about-eyebrow">OUR PROMISE</p>
            <h2 id="values-heading" className="about-sub-title">
              Guided by Three Principles
            </h2>
          </div>

          <div className="about-values-grid">
            {VALUES.map((val, idx) => (
              <article
                key={val.number}
                className="about-value-card"
                style={{ '--card-delay': `${idx * 80}ms` }}
              >
                <span className="about-value-num">{val.number}</span>
                <h3 className="about-value-title">{val.title}</h3>
                <p className="about-value-text">{val.text}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Apiary Gallery */}
        <AboutGallery />

        {/* Process Timeline */}
        <ProcessSection />

        <WhatsAppBanner />
      </main>

      <Footer />
    </div>
  );
}
