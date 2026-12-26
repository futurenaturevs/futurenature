import '../styles/whatsapp-banner.css';

const WHATSAPP_URL =
  'https://wa.me/917418187578?text=Hi%20FutureNature!%20I%20would%20like%20to%20order%20fresh%20raw%20honey.';

export default function WhatsAppBanner() {
  return (
    <section
      className="wa-banner-section"
      aria-label="Order via WhatsApp"
    >
      <div className="wa-banner-inner">
        <div className="wa-banner">
          <div className="wa-banner-gloss" aria-hidden="true" />
          <div className="wa-banner-sheen" aria-hidden="true" />

          <div className="wa-banner-copy">
            <h2 className="wa-banner-title">
              Order via <em>WhatsApp</em>
            </h2>
            <p className="wa-banner-text">
              Skip the queue! Chat directly with us to get fresh honey
              <br className="wa-banner-br" /> delivered to your doorstep.
            </p>
          </div>

          <div className="wa-banner-actions">
            <div className="wa-icon-ring" aria-hidden="true">
              <div className="wa-icon-circle">
                <svg viewBox="0 0 32 32" fill="currentColor">
                  <path d="M16.04 3C9.04 3 3.36 8.67 3.36 15.65c0 2.23.58 4.41 1.69 6.33L3 29l7.24-1.9a12.66 12.66 0 0 0 5.8 1.4h.01c7 0 12.68-5.67 12.68-12.65C28.73 8.67 23.04 3 16.04 3zm0 23.16h-.01a10.48 10.48 0 0 1-5.34-1.46l-.38-.23-4.3 1.13 1.15-4.18-.25-.4a10.43 10.43 0 0 1-1.6-5.57c0-5.79 4.72-10.5 10.53-10.5 2.81 0 5.45 1.09 7.44 3.08a10.43 10.43 0 0 1 3.08 7.42c0 5.79-4.72 10.5-10.32 10.71zm5.77-7.86c-.32-.16-1.87-.92-2.16-1.03-.29-.1-.5-.16-.71.16-.21.32-.82 1.03-1 1.24-.18.21-.37.24-.68.08-.32-.16-1.33-.49-2.54-1.56-.94-.84-1.57-1.87-1.76-2.18-.18-.32-.02-.49.14-.64.14-.14.32-.37.47-.55.16-.18.21-.32.32-.53.1-.21.05-.4-.03-.55-.08-.16-.71-1.71-.97-2.34-.26-.62-.52-.54-.71-.55l-.6-.01c-.21 0-.55.08-.84.4-.29.32-1.1 1.08-1.1 2.63 0 1.55 1.13 3.05 1.29 3.26.16.21 2.22 3.39 5.38 4.75.75.32 1.34.52 1.8.66.75.24 1.44.21 1.98.13.6-.09 1.87-.76 2.13-1.5.26-.74.26-1.37.18-1.5-.08-.13-.29-.21-.6-.37z" />
                </svg>
              </div>
            </div>

            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="wa-cta"
            >
              <span>Start Chatting</span>
              <span className="wa-cta-arrow" aria-hidden="true">
                →
              </span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
