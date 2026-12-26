import { useState } from 'react';
import logo from '../assets/logo.png';
import '../styles/footer.css';

const CURRENT_YEAR = new Date().getFullYear();

const SOCIAL_LINKS = [
  {
    id: 'youtube',
    label: 'YouTube',
    href: 'https://www.youtube.com/@FutureNatureOfficial',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor">
        <path d="M23.5 6.2a3.02 3.02 0 0 0-2.12-2.14C19.52 3.55 12 3.55 12 3.55s-7.52 0-9.38.51A3.02 3.02 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3.02 3.02 0 0 0 2.12 2.14c1.86.51 9.38.51 9.38.51s7.52 0 9.38-.51a3.02 3.02 0 0 0 2.12-2.14A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8zM9.6 15.6V8.4l6.24 3.6-6.24 3.6z" />
      </svg>
    ),
  },
  {
    id: 'whatsapp',
    label: 'WhatsApp',
    href: 'https://wa.me/917418187578?text=Hi%20FutureNature!%20I%20would%20like%20to%20order%20fresh%20raw%20honey.',
    icon: (
      <svg viewBox="0 0 32 32" fill="currentColor">
        <path d="M16.04 3C9.04 3 3.36 8.67 3.36 15.65c0 2.23.58 4.41 1.69 6.33L3 29l7.24-1.9a12.66 12.66 0 0 0 5.8 1.4h.01c7 0 12.68-5.67 12.68-12.65C28.73 8.67 23.04 3 16.04 3zm0 23.16h-.01a10.48 10.48 0 0 1-5.34-1.46l-.38-.23-4.3 1.13 1.15-4.18-.25-.4a10.43 10.43 0 0 1-1.6-5.57c0-5.79 4.72-10.5 10.53-10.5 2.81 0 5.45 1.09 7.44 3.08a10.43 10.43 0 0 1 3.08 7.42c0 5.79-4.72 10.5-10.32 10.71z" />
      </svg>
    ),
  },
  {
    id: 'instagram',
    label: 'Instagram',
    href: 'https://www.instagram.com/futurenatureofficial/?hl=en',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="0.9" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    id: 'threads',
    label: 'Threads',
    href: 'https://www.threads.com/@futurenatureofficial?xmt=AQG0FryfLSOnKk-M_xJWKPnTHgaVKMy2lAzLP36tiJUWUFU',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M19 12c0-4.97-3.13-8-7-8-4.42 0-7.5 3.24-7.5 8s3.08 8 7.5 8c2.65 0 4.86-1.05 6.18-2.8" />
        <path d="M15.8 11.4c-.16-1.9-1.42-3.05-3.45-3.05-1.56 0-2.66.72-3.18 1.9" />
        <path d="M15.8 11.4c.1 1.65-.18 3.7-1.95 4.45-1.26.53-2.9.25-3.65-.68-.62-.76-.48-2.06.4-2.62 1-.63 2.8-.62 4.35.12 1.8.86 2.9 2.22 2.9 3.63" />
      </svg>
    ),
  },
];

const EXPLORE_LINKS = [
  { label: 'Home', page: 'home' },
  { label: 'Products', page: 'products' },
  { label: 'About', page: 'about' },
  { label: 'Recipes', page: 'recipes' },
  { label: 'Contact', page: 'contact' },
];

const VARIETY_LINKS = [
  'Wildflower Reserve',
  'Spring Acacia Blossom',
  'Dark Buckwheat Harvest',
  'Raw Honeycomb Ritual',
];

export default function Footer({ onNavigate }) {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (event) => {
    event.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  const handleLinkClick = (event, page, hash) => {
    if (typeof onNavigate === 'function') {
      event.preventDefault();
      onNavigate(page, hash);
    }
  };

  return (
    <footer className="fn-footer">
      <div className="fn-footer-inner">
        <div className="fn-footer-grid">
          {/* Brand */}
          <div className="fn-footer-brand">
            <a
              href="#home"
              className="fn-footer-logo-link"
              aria-label="FutureNature home"
              onClick={(e) => handleLinkClick(e, 'home')}
            >
              <img src={logo} alt="FutureNature" className="fn-footer-logo" />
            </a>
            <p className="fn-footer-tagline">
              Pure, raw, unheated honey harvested slowly from untouched
              wildflower landscapes — from our hives straight to your home.
            </p>
            <div className="fn-footer-socials" aria-label="Social links">
              {SOCIAL_LINKS.map((item) => (
                <a
                  key={item.id}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="fn-social-btn"
                  aria-label={item.label}
                >
                  {item.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Explore */}
          <div className="fn-footer-col">
            <h3 className="fn-footer-heading">Explore</h3>
            <ul className="fn-footer-links">
              {EXPLORE_LINKS.map((item) => (
                <li key={item.page}>
                  <a
                    href={`#${item.page}`}
                    onClick={(e) => handleLinkClick(e, item.page)}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Shop Varieties */}
          <div className="fn-footer-col">
            <h3 className="fn-footer-heading">Shop Varieties</h3>
            <ul className="fn-footer-links">
              {VARIETY_LINKS.map((label) => (
                <li key={label}>
                  <a
                    href="#daily-deals"
                    onClick={(e) => handleLinkClick(e, 'products')}
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter & Contact */}
          <div className="fn-footer-col fn-footer-newsletter">
            <h3 className="fn-footer-heading">Harvest Notes</h3>
            <p className="fn-footer-note">
              Receive seasonal small-batch harvest drops and exclusive deals.
            </p>
            {subscribed ? (
              <p className="fn-footer-success">
                Thank you for subscribing to FutureNature!
              </p>
            ) : (
              <form className="fn-newsletter-form" onSubmit={handleSubscribe}>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your email address"
                  aria-label="Email address"
                  required
                  className="fn-newsletter-input"
                />
                <button type="submit" className="fn-newsletter-btn">
                  Join
                </button>
              </form>
            )}
            <div className="fn-footer-contact-list">
              <a
                href="mailto:futurenatureofficial@gmail.com"
                className="fn-footer-contact-link"
              >
                futurenatureofficial@gmail.com
              </a>
              <a
                href="tel:+917418187578"
                className="fn-footer-contact-link"
              >
                +91 74181 87578
              </a>
              <p className="fn-footer-address">
                Tiruchengode, Namakkal, Tamilnadu-637302.
              </p>
            </div>
          </div>
        </div>

        <div className="fn-footer-bottom">
          <p className="fn-footer-copy">
            © {CURRENT_YEAR} FutureNature. All rights reserved.
          </p>
          <div className="fn-footer-legal">
            <a
              href="#contact"
              onClick={(e) => handleLinkClick(e, 'contact')}
            >
              Contact Support
            </a>
            <span aria-hidden="true">·</span>
            <a
              href="#about"
              onClick={(e) => handleLinkClick(e, 'about')}
            >
              About Our Hives
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
