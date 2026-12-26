import { useEffect, useState } from 'react';
import Navbar from './Navbar.jsx';
import WhatsAppBanner from './WhatsAppBanner.jsx';
import Footer from './Footer.jsx';
import { saveInquiry } from '../data/adminStore.js';
import '../styles/home.css';
import '../styles/contact-page.css';

const WHATSAPP_URL =
  'https://wa.me/917418187578?text=Hi%20FutureNature!%20I%20have%20a%20question%20about%20your%20raw%20honey.';

const WEB3FORMS_ACCESS_KEY = '77ff89c5-eee3-4d1d-bf19-ba1587b06049';

const CONTACT_INFO = [
  {
    id: 'location',
    label: 'Visit Us',
    value: '1226, Karumapuram (p.o), Tiruchengode, Namakkal, Tamilnadu-637302.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z" />
        <circle cx="12" cy="10" r="3" />
      </svg>
    ),
  },
  {
    id: 'phone',
    label: 'Call Us',
    value: '+91 74181 87578',
    href: 'tel:+917418187578',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.86 19.86 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.86 19.86 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" />
      </svg>
    ),
  },
  {
    id: 'email',
    label: 'Email Us',
    value: 'futurenatureofficial@gmail.com',
    href: 'mailto:futurenatureofficial@gmail.com',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="4" width="20" height="16" rx="2" />
        <path d="m22 6-10 7L2 6" />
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
    phone: '',
    message: '',
  });
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (
      !form.name.trim() ||
      !form.email.trim() ||
      !form.phone.trim() ||
      !form.message.trim()
    ) {
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          access_key: WEB3FORMS_ACCESS_KEY,
          subject: `New Inquiry from ${form.name.trim()} — FutureNature`,
          from_name: 'FutureNature Website',
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          message: form.message.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        throw new Error(data?.message || 'Unable to send message right now.');
      }

      // Also save inquiry to Supabase (source: web3forms) so Admin Inquiries can display & filter it
      saveInquiry({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        message: form.message.trim(),
        source: 'web3forms',
      }).catch(() => {
        // Non-fatal if DB table hasn't been created yet
      });

      setSubmitted(true);
      setForm({ name: '', email: '', phone: '', message: '' });
    } catch (err) {
      setError(err.message || 'Unable to send message. Please try again.');
    } finally {
      setSubmitting(false);
    }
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
            Questions about our seasonal harvests, gift boxes, or apiary visits?
            Write to us directly — we reply personally from the foothills of the
            Western Ghats.
          </p>
        </section>

        {/* Two-Column Contact Grid */}
        <section
          id="contact-grid"
          className="contact-grid-section"
          aria-label="Contact details and message form"
        >
          <div className="contact-grid">
            {/* Dark Espresso Info Card */}
            <aside className="contact-info-card">
              <div className="contact-info-glow" aria-hidden="true" />
              <p className="contact-info-eyebrow">FUTURENATURE APIARY</p>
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

              <div className="contact-info-footer">
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="contact-wa-btn"
                >
                  Chat on WhatsApp →
                </a>

                <div className="contact-socials" aria-label="Social links">
                  <a
                    href="https://www.youtube.com/@FutureNatureOfficial"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="contact-social-btn"
                    aria-label="YouTube"
                  >
                    <svg viewBox="0 0 24 24" fill="currentColor">
                      <path d="M23.5 6.2a3.02 3.02 0 0 0-2.12-2.14C19.52 3.55 12 3.55 12 3.55s-7.52 0-9.38.51A3.02 3.02 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3.02 3.02 0 0 0 2.12 2.14c1.86.51 9.38.51 9.38.51s7.52 0 9.38-.51a3.02 3.02 0 0 0 2.12-2.14A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8zM9.6 15.6V8.4l6.24 3.6-6.24 3.6z" />
                    </svg>
                  </a>
                  <a
                    href="https://wa.me/917418187578?text=Hi%20FutureNature!%20I%20would%20like%20to%20order%20fresh%20raw%20honey."
                    target="_blank"
                    rel="noopener noreferrer"
                    className="contact-social-btn"
                    aria-label="WhatsApp"
                  >
                    <svg viewBox="0 0 32 32" fill="currentColor">
                      <path d="M16.04 3C9.04 3 3.36 8.67 3.36 15.65c0 2.23.58 4.41 1.69 6.33L3 29l7.24-1.9a12.66 12.66 0 0 0 5.8 1.4h.01c7 0 12.68-5.67 12.68-12.65C28.73 8.67 23.04 3 16.04 3zm0 23.16h-.01a10.48 10.48 0 0 1-5.34-1.46l-.38-.23-4.3 1.13 1.15-4.18-.25-.4a10.43 10.43 0 0 1-1.6-5.57c0-5.79 4.72-10.5 10.53-10.5 2.81 0 5.45 1.09 7.44 3.08a10.43 10.43 0 0 1 3.08 7.42c0 5.79-4.72 10.5-10.32 10.71z" />
                    </svg>
                  </a>
                  <a
                    href="https://www.instagram.com/futurenatureofficial/?hl=en"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="contact-social-btn"
                    aria-label="Instagram"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="3" width="18" height="18" rx="5" />
                      <circle cx="12" cy="12" r="4" />
                      <circle cx="17.5" cy="6.5" r="0.9" fill="currentColor" stroke="none" />
                    </svg>
                  </a>
                  <a
                    href="https://www.threads.com/@futurenatureofficial?xmt=AQG0FryfLSOnKk-M_xJWKPnTHgaVKMy2lAzLP36tiJUWUFU"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="contact-social-btn"
                    aria-label="Threads"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M19 12c0-4.97-3.13-8-7-8-4.42 0-7.5 3.24-7.5 8s3.08 8 7.5 8c2.65 0 4.86-1.05 6.18-2.8" />
                      <path d="M15.8 11.4c-.16-1.9-1.42-3.05-3.45-3.05-1.56 0-2.66.72-3.18 1.9" />
                      <path d="M15.8 11.4c.1 1.65-.18 3.7-1.95 4.45-1.26.53-2.9.25-3.65-.68-.62-.76-.48-2.06.4-2.62 1-.63 2.8-.62 4.35.12 1.8.86 2.9 2.22 2.9 3.63" />
                    </svg>
                  </a>
                </div>
              </div>
            </aside>

            {/* Honey-Parchment Message Form Card */}
            <div className="contact-form-card">
              <p className="contact-form-eyebrow">SEND A NOTE</p>
              <h2 className="contact-form-title">Write to Us</h2>

              {submitted ? (
                <div className="contact-success" role="status">
                  <span className="contact-success-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </span>
                  <h3>Thank you for reaching out</h3>
                  <p>
                    We&apos;ve received your message and our apiary team will
                    reply within 24 hours.
                  </p>
                  <button
                    type="button"
                    className="meli-cta contact-reset-btn"
                    onClick={() => setSubmitted(false)}
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form className="contact-form" onSubmit={handleSubmit}>
                  {error && (
                    <div className="contact-error" role="alert">
                      {error}
                    </div>
                  )}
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
                    <span>Mobile Number</span>
                    <input
                      type="tel"
                      name="phone"
                      value={form.phone}
                      onChange={handleChange}
                      placeholder="+91 74181 87578"
                      required
                    />
                  </label>

                  <label className="contact-field">
                    <span>Message</span>
                    <textarea
                      name="message"
                      rows={5}
                      value={form.message}
                      onChange={handleChange}
                      placeholder="Tell us about your order, event, or question..."
                      required
                    />
                  </label>

                  <button
                    type="submit"
                    className="meli-cta contact-submit"
                    disabled={submitting}
                  >
                    {submitting ? 'Sending...' : 'Send Message →'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>

        <WhatsAppBanner />
      </main>

      <Footer onNavigate={onNavigate} />
    </div>
  );
}
