import fssaiLogo from '../assets/fssai-logo.png';
import '../styles/about-page.css';

const PURITY_CHECKS = [
  '100% Antibiotic Free',
  'No Added Sugar',
  'Lab Tested Quality',
];

export default function PurityCertCard() {
  return (
    <section
      className="about-cert-section"
      aria-label="Government Certified Purity"
    >
      <div className="cert-card">
        <div className="cert-corner cert-corner--tl" aria-hidden="true" />
        <div className="cert-corner cert-corner--br" aria-hidden="true" />

        <div className="cert-brand">
          <img
            src={fssaiLogo}
            alt="FSSAI Certified"
            className="cert-fssai-img"
          />
          <span className="cert-verified-tag">
            <span className="cert-verified-dot" aria-hidden="true" />
            Verified License
          </span>
        </div>

        <div className="cert-divider" aria-hidden="true" />

        <div className="cert-body">
          <p className="cert-eyebrow">Government Certified Purity</p>
          <h3 className="cert-title">
            Food Safety &amp; Standards Authority of India
          </h3>
          <div className="cert-license">
            <span className="cert-license-label">LIC. NO.</span>
            <span className="cert-license-num">22424445000161</span>
          </div>
        </div>

        <ul className="cert-checks">
          {PURITY_CHECKS.map((item) => (
            <li key={item} className="cert-check-item">
              <span className="cert-check-icon" aria-hidden="true">
                ✓
              </span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
