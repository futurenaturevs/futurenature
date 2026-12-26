import { useEffect, useState } from 'react';
import Navbar from './Navbar.jsx';
import WhatsAppBanner from './WhatsAppBanner.jsx';
import Footer from './Footer.jsx';
import '../styles/home.css';
import '../styles/contact-page.css';

const WHATSAPP_URL =
  'https://wa.me/?text=Hi%20FutureNature!%20I%20have%20a%20question%20about%20your%20raw%20honey.';

const CONTACT_INFO = [
  {
    id: 'location',
    label: 'Apiary Location',
    value: 'Western Ghats Foothills, Tamil Nadu, India',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z" />
        <circle cx="12" cy="10" r="3" />
      </svg>
    ),
  },
  {
    id: 'email',
    label: 'Email Us',
    value: 'hello@futurenature.in',
    href: 'mailto:hello@futurenature.in',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="4" width="20" height="16" rx="2" />
        <path d="m22 6-10 7L2 6" />
      </svg>
    ),
  },
  {
    id: 'phone',
    label: 'Phone & WhatsApp',
    value: '+91 98765 43210',
    href: 'tel:+919876543210',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.86 19.86 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.86 19.86 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" />
      </svg>
    ),
  },
  {
    id: 'hours',
    label: 'Apiary Hours',
    value: 'Mon – Sat · 9:00 AM – 6:30 PM IST',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <polyline points="12 6 12 12 16 14" />
      </svg>
    ),
  },
];

export default function ContactPage({ bagCount = 0, onNavigate }) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    subject: 'Order Inquiry',
    message: '',
  });
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) return;
    setSubmitted(true);
    setForm({ name: '', email: '', subject: 'Order Inquiry', message: '' });
  };

  return (
    <div className="contact-page">
      <Navbar
        currentPage="contact"
        bagCount={bagCount}
        onNavigate={onNavigate}
        isStatic
      />

      <main className="contact-main">
        {/* Centered Editorial Hero */}
        <section className="contact-hero">
          <p className="contact-eyebrow">GET IN TOUCH</p>
          <h1 className="contact-title">
            Let&apos;s <em>Talk Honey</em>
          </h1>
          <span className="contact-v-divider" aria-hidden="true" />
          <p className="contact-lead">
            Questions about our seasonal harvests, gift boxes, or wholesale
            orders? We would love to hear from you.
          </p>
        </section>

        {/* Two-Column Contact Grid */}
        <section className="contact-grid-section" aria-label="Contact details and form">
          <div className="contact-grid">
            {/* Dark Espresso Info Card */}
            <aside className="contact-info-card">
              <div className="contact-info-glow" aria-hidden="true" />
              <p className="contact-info-eyebrow">FUTURE NATURE APIARY</p>
              <h2 className="contact-info-title">Direct From Our Hives</h2>
              <p className="contact-info-text">
                Reach out directly to our beekeeping team in Tamil Nadu for
                personal guidance on selecting the right raw honey variety.
              </p>

              <ul className="contact-info-list">
                {CONTACT_INFO.map((item) => (
                  <li key={item.id} className="contact-info-item">
                    <span className="contact-info-icon" aria-hidden="true">
                      {item.icon}
                    </span>
                    <div className="contact-info-copy">
                      <span className="contact-info-label">{item.label}</span>
                      {item.href ? (
                        <a href={item.href} className="contact-info-value">
                          {item.value}
                        </a>
                      ) : (
                        <span className="contact-info-value">{item.value}</span>
                      )}
                    </div>
                  </li>
                ))}
              </ul>

              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="contact-wa-btn"
              >
                Chat on WhatsApp →
              </a>
            </aside>

            {/* Warm Ivory Message Form */}
            <div className="contact-form-card">
              <p className="contact-form-eyebrow">SEND A NOTE</p>
              <h2 className="contact-form-title">Write to Us</h2>

              {submitted ? (
                <div className="contact-success" role="status">
                  <span className="contact-success-icon" aria-hidden="true">
                    ✓
                  </span>
                  <h3>Thank you for reaching out!</h3>
                  <p>
                    We&apos;ve received your message and our team will reply
                    within 24 hours.
                  </p>
                  <button
                    type="button"
                    className="meli-cta"
                    onClick={() => setSubmitted(false)}
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form className="contact-form" onSubmit={handleSubmit}>
                  <div className="contact-form-row">
                    <label className="contact-field">
                      <span>Full Name</span>
                      <input
                        type="text"
                        name="name"
                        value={form.name}
                        onChange={handleChange}
                        placeholder="Your name"
                        required
                      />
                    </label>

                    <label className="contact-field">
                      <span>Email Address</span>
                      <input
                        type="email"
                        name="email"
                        value={form.email}
                        onChange={handleChange}
                        placeholder="you@example.com"
                        required
                      />
                    </label>
                  </div>

                  <label className="contact-field">
                    <span>Subject</span>
                    <select
                      name="subject"
                      value={form.subject}
                      onChange={handleChange}
                    >
                      <option value="Order Inquiry">Order Inquiry</option>
                      <option value="Gift Sets">Gift Sets</option>
                      <option value="Wholesale / Bulk">Wholesale / Bulk</option>
                      <option value="General Question">General Question</option>
                    </select>
                  </label>

                  <label className="contact-field">
                    <span>Message</span>
                    <textarea
                      name="message"
                      rows={5}
                      value={form.message}
                      onChange={handleChange}
                      placeholder="Tell us how we can help..."
                      required
                    />
                  </label>

                  <button type="submit" className="meli-cta contact-submit">
                    Send Message
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>

        <WhatsAppBanner />
      </main>

      <Footer />
    </div>
  );
}
