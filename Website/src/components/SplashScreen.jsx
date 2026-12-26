import { useEffect, useState } from 'react';
import logo from '../assets/logo.png';
import '../styles/splash.css';

const DURATION_MS = 3200;

export default function SplashScreen({ onComplete }) {
  const [progress, setProgress] = useState(0);
  const [isLeaving, setIsLeaving] = useState(false);

  useEffect(() => {
    const startTime = performance.now();
    let rafId = 0;
    let exitTimer = 0;

    function tick(now) {
      const elapsed = now - startTime;
      const pct = Math.min(100, (elapsed / DURATION_MS) * 100);
      setProgress(pct);

      if (elapsed < DURATION_MS) {
        rafId = requestAnimationFrame(tick);
      } else {
        setIsLeaving(true);
        exitTimer = setTimeout(() => {
          if (onComplete) onComplete();
        }, 650);
      }
    }

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(exitTimer);
    };
  }, [onComplete]);

  return (
    <div
      className={`splash-overlay${isLeaving ? ' is-leaving' : ''}`}
      role="status"
      aria-live="polite"
      aria-label="Loading FutureNature"
    >
      <div className="splash-ambient" aria-hidden="true" />

      <div className="splash-content">
        <div className="splash-logo-wrap">
          <img src={logo} alt="FutureNature" className="splash-logo" />
        </div>

        <p className="splash-eyebrow">Raw · Pure · Slow by Nature</p>

        <div className="splash-loader">
          <div className="splash-track">
            <div className="splash-fill" style={{ width: `${progress}%` }}>
              <span className="splash-shimmer" aria-hidden="true" />
            </div>
          </div>
          <span className="splash-percent">{Math.round(progress)}%</span>
        </div>
      </div>
    </div>
  );
}
