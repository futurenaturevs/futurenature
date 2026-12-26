import { useState } from 'react';
import logo from '../assets/logo.png';
import '../styles/footer.css';

const CURRENT_YEAR = new Date().getFullYear();

export default function Footer() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (event) => {
    event.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer className="fn-footer">
      <div className="fn-footer-inner">
        <div className="fn-footer-grid">
          {/* Brand */}
          <div className="fn-footer-brand">
            <a href="#home" className="fn-footer-logo-link" aria-label="FutureNature home">
              <img src={logo} alt="FutureNature" className="fn-footer-logo" />
            </a>
            <p className="fn-footer-tagline">
              Pure, raw, unheated honey harvested slowly from untouched
              wildflower landscapes — from our hives straight to your home.
            </p>
            <div className="fn-footer-socials" aria-label="Social links">
              <a
                href="#home"
                className="fn-social-btn"
                aria-label="Instagram"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
                </svg>
              </a>
              <a
                href="#home"
                className="fn-social-btn"
                aria-label="Facebook"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                </svg>
              </a>
              <a
                href="https://wa.me/917418187578?text=Hi%20FutureNature!%20I%20would%20like%20to%20order%20fresh%20raw%20honey."
                target="_blank"
                rel="noopener noreferrer"
                className="fn-social-btn"
                aria-label="WhatsApp"
              >
                <svg viewBox="0 0 32 32" fill="currentColor">
                  <path d="M16.04 3C9.04 3 3.36 8.67 3.36 15.65c0 2.23.58 4.41 1.69 6.33L3 29l7.24-1.9a12.66 12.66 0 0 0 5.8 1.4h.01c7 0 12.68-5.67 12.68-12.65C28.73 8.67 23.04 3 16.04 3zm0 23.16h-.01a10.48 10.48 0 0 1-5.34-1.46l-.38-.23-4.3 1.13 1.15-4.18-.25-.4a10.43 10.43 0 0 1-1.6-5.57c0-5.79 4.72-10.5 10.53-10.5 2.81 0 5.45 1.09 7.44 3.08a10.43 10.43 0 0 1 3.08 7.42c0 5.79-4.72 10.5-10.32 10.71z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Explore */}
          <div className="fn-footer-col">
            <h3 className="fn-footer-heading">Explore</h3>
            <ul className="fn-footer-links">
              <li><a href="#home">Home</a></li>
              <li><a href="#daily-deals">Daily Deals</a></li>
              <li><a href="#hives">Harvest Collection</a></li>
              <li><a href="#about">From Hive to Home</a></li>
            </ul>
          </div>

          {/* Varieties */}
          <div className="fn-footer-col">
            <h3 className="fn-footer-heading">Shop Varieties</h3>
            <ul className="fn-footer-links">
              <li><a href="#daily-deals">Wildflower Reserve</a></li>
              <li><a href="#daily-deals">Spring Acacia Blossom</a></li>
              <li><a href="#daily-deals">Dark Buckwheat Harvest</a></li>
              <li><a href="#daily-deals">Raw Honeycomb Ritual</a></li>
            </ul>
          </div>

          {/* Newsletter */}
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
            <p className="fn-footer-contact">futurenatureofficial@gmail.com</p>
          </div>
        </div>

        <div className="fn-footer-bottom">
          <p className="fn-footer-copy">
            © {CURRENT_YEAR} FutureNature. All rights reserved.
          </p>
          <div className="fn-footer-legal">
            <a href="#home">Privacy Policy</a>
            <span aria-hidden="true">·</span>
            <a href="#home">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
