import { useEffect } from 'react';

const EXCLUDED_SELECTOR = [
  '.splash-overlay',
  '.circular-carousel',
  '.prod-modal-backdrop',
  '.prod-fullview',
  '.recipe-modal-backdrop',
  '.meli-nav',
  '.adm-shell',
  '.adm-login-page',
  '.auth-modal-backdrop',
  '.cart-drawer-backdrop',
].join(', ');

const HEADING_SELECTOR = [
  'h1',
  'h2',
  'h3',
  '.meli-title',
  '.products-title',
  '.recipes-title',
  '.about-title',
  '.deals-title',
  '.deal-title',
  '.prod-title',
  '.recipe-title',
  '.gallery-title',
  '.process-title',
  '.process-card-title',
  '.wa-banner-title',
  '.about-sub-title',
  '.about-value-title',
  '.fn-footer-heading',
].join(', ');

const RISE_SELECTOR = [
  /* Home hero */
  '.meli-eyebrow',
  '.meli-subtitle',
  '.meli-paragraph',
  /* Daily Deals */
  '.deals-eyebrow',
  /* WhatsApp Banner */
  '.wa-banner-text',
  /* Harvest Gallery */
  '.gallery-eyebrow',
  /* Process Section */
  '.process-eyebrow',
  '.process-subtitle',
  '.process-step-label',
  '.process-card-sub',
  '.process-card-desc',
  '.process-tamil-title',
  '.process-tamil-text',
  /* Products Page */
  '.products-eyebrow',
  '.products-lead',
  '.prod-tag',
  /* Recipes Page */
  '.recipes-eyebrow',
  '.recipes-lead',
  '.recipe-meta',
  '.recipe-summary',
  /* About Page */
  '.about-eyebrow',
  '.about-lead',
  '.about-keeper-eyebrow',
  '.about-keeper-role',
  '.about-keeper-text',
  '.about-keeper-sign',
  '.cert-eyebrow',
  '.cert-checks li',
  '.about-value-text',
  /* About Journey */
  '.journey-eyebrow',
  '.journey-subtitle',
  '.journey-step-label',
  '.journey-card-sub',
  '.journey-principle-kicker',
  '.journey-principle-text',
  '.journey-card-desc',
  '.journey-tamil-title',
  '.journey-tamil-text',
  /* Contact Page */
  '.contact-eyebrow',
  '.contact-lead',
  '.contact-info-eyebrow',
  '.contact-info-text',
  '.contact-form-eyebrow',
  /* Footer */
  '.fn-footer-tagline',
  '.fn-footer-note',
].join(', ');

const CONTENT_SELECTOR = [
  /* Home hero */
  '.meli-cta',
  /* Daily Deals */
  '.deals-countdown-wrap',
  '.deal-card',
  /* WhatsApp Banner */
  '.wa-banner',
  /* Process Section */
  '.process-card',
  '.process-hex-wrap',
  /* Products Page */
  '.products-rule',
  '.products-controls',
  '.prod-card',
  /* Recipes Page */
  '.recipes-rule',
  '.recipes-filters',
  '.recipe-card',
  /* About Page */
  '.about-v-divider',
  '.about-keeper-media',
  '.about-keeper-card',
  '.cert-card',
  '.about-stat-item',
  '.about-value-card',
  /* About Journey */
  '.journey-card',
  '.journey-hex-wrap',
  /* Contact Page */
  '.contact-v-divider',
  '.contact-info-card',
  '.contact-form-card',
  /* Footer */
  '.fn-footer-brand',
  '.fn-footer-col',
  '.fn-footer-bottom',
].join(', ');

function isExcluded(el) {
  return Boolean(el.closest(EXCLUDED_SELECTOR));
}

function parsePx(value) {
  if (!value || value === 'normal') return '0px';
  const num = parseFloat(value);
  return Number.isFinite(num) ? `${num}px` : '0px';
}

function isElementInViewport(el) {
  const rect = el.getBoundingClientRect();
  const vh = window.innerHeight || document.documentElement.clientHeight;
  const vw = window.innerWidth || document.documentElement.clientWidth;
  return (
    rect.width > 0 &&
    rect.height > 0 &&
    rect.bottom > vh * 0.02 &&
    rect.top < vh * 0.98 &&
    rect.right > 0 &&
    rect.left < vw
  );
}

function applyStaggerDelay(el, indexFallback) {
  const parent = el.parentElement;
  if (parent && parent.children.length > 1) {
    const siblings = Array.prototype.filter.call(
      parent.children,
      (child) => child.hasAttribute('data-scroll-anim')
    );
    const sibIndex = siblings.indexOf(el);
    if (sibIndex >= 0) {
      const delay = Math.min(sibIndex, 5) * 60;
      el.style.setProperty('--sa-delay', `${delay}ms`);
      return;
    }
  }
  const delay = (indexFallback % 3) * 45;
  el.style.setProperty('--sa-delay', `${delay}ms`);
}

function tagElement(el, type, indexFallback) {
  if (isExcluded(el)) return false;
  if (el.getAttribute('data-scroll-anim')) return false;

  if (type === 'heading') {
    const cs = window.getComputedStyle(el);
    const ls = cs.letterSpacing === 'normal' ? 'normal' : cs.letterSpacing;
    const ws = cs.wordSpacing === 'normal' ? 'normal' : cs.wordSpacing;
    el.style.setProperty('--sa-ls', ls);
    el.style.setProperty('--sa-ls-num', parsePx(cs.letterSpacing));
    el.style.setProperty('--sa-ws', ws);
    el.style.setProperty('--sa-ws-num', parsePx(cs.wordSpacing));
    el.style.setProperty('--sa-delay', '0ms');
    el.setAttribute('data-scroll-anim', type);
  } else {
    el.setAttribute('data-scroll-anim', type);
    applyStaggerDelay(el, indexFallback);
  }

  return true;
}

function collectAndTag(root = document) {
  const newlyTagged = [];

  if (root instanceof Element) {
    if (root.matches(HEADING_SELECTOR) && tagElement(root, 'heading', 0)) {
      newlyTagged.push(root);
    } else if (root.matches(RISE_SELECTOR) && tagElement(root, 'rise', 0)) {
      newlyTagged.push(root);
    } else if (
      root.matches(CONTENT_SELECTOR) &&
      tagElement(root, 'content', 0)
    ) {
      newlyTagged.push(root);
    }
  }

  const headings = root.querySelectorAll(HEADING_SELECTOR);
  headings.forEach((el, idx) => {
    if (tagElement(el, 'heading', idx)) {
      newlyTagged.push(el);
    }
  });

  const rises = root.querySelectorAll(RISE_SELECTOR);
  rises.forEach((el, idx) => {
    if (tagElement(el, 'rise', idx)) {
      newlyTagged.push(el);
    }
  });

  const contents = root.querySelectorAll(CONTENT_SELECTOR);
  contents.forEach((el, idx) => {
    if (tagElement(el, 'content', idx)) {
      newlyTagged.push(el);
    }
  });

  return newlyTagged;
}

export default function useScrollAnimations(pageKey, splashDone = true) {
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const allTagged = () =>
      Array.from(document.querySelectorAll('[data-scroll-anim]')).filter(
        (el) => !isExcluded(el)
      );

    // Always tag existing elements immediately
    collectAndTag(document);
    const initialTargets = allTagged();

    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      initialTargets.forEach((el) => el.classList.add('is-inview'));

      const reducedObserver = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
          mutation.addedNodes.forEach((node) => {
            if (node instanceof Element) {
              collectAndTag(node).forEach((el) =>
                el.classList.add('is-inview')
              );
            }
          });
        });
      });
      reducedObserver.observe(document.body, {
        childList: true,
        subtree: true,
      });

      return () => reducedObserver.disconnect();
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const vh = window.innerHeight || document.documentElement.clientHeight;
        entries.forEach((entry) => {
          const el = entry.target;
          if (entry.isIntersecting) {
            // Defer Home hero reveal until splash finishes lifting
            if (
              !splashDone &&
              pageKey === 'home' &&
              el.closest('.meli-hero')
            ) {
              return;
            }
            el.classList.add('is-inview');
            // Daily Deals and Products cards animate only once
            if (el.matches('.deal-card, .prod-card')) {
              observer.unobserve(el);
            }
          } else {
            // Keep Daily Deals and Products cards visible after first reveal
            if (el.matches('.deal-card, .prod-card')) {
              return;
            }
            // Hysteresis: only reset when the element is fully outside the
            // viewport (with a buffer) so transform shifts cannot cause
            // an edge flicker loop.
            const rect = entry.boundingClientRect;
            if (rect.bottom < -40 || rect.top > vh + 40) {
              el.classList.remove('is-inview');
            }
          }
        });
      },
      {
        threshold: 0.01,
        rootMargin: '0px 0px -2% 0px',
      }
    );

    const revealVisibleNow = (targets) => {
      targets.forEach((el) => {
        if (!splashDone && pageKey === 'home' && el.closest('.meli-hero')) {
          return;
        }
        if (isElementInViewport(el)) {
          el.classList.add('is-inview');
        }
      });
    };

    const rafIds = [];
    const scheduleRevealCheck = (targets) => {
      const id1 = requestAnimationFrame(() => {
        const id2 = requestAnimationFrame(() => {
          revealVisibleNow(targets);
        });
        rafIds.push(id2);
      });
      rafIds.push(id1);
    };

    // Observe all currently tagged elements
    initialTargets.forEach((el) => observer.observe(el));

    // Play smooth entrance for above-the-fold elements on mount / page switch
    scheduleRevealCheck(initialTargets);

    // Safety fallback so above-the-fold elements can never remain hidden
    const safetyTimer = setTimeout(() => {
      revealVisibleNow(allTagged());
    }, 280);

    // Watch DOM additions for dynamically filtered cards (Products / Recipes)
    const mutationObserver = new MutationObserver((mutations) => {
      const addedTargets = [];
      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => {
          if (node instanceof Element) {
            const tagged = collectAndTag(node);
            tagged.forEach((el) => {
              observer.observe(el);
              addedTargets.push(el);
            });
          }
        });
      });

      if (addedTargets.length > 0) {
        scheduleRevealCheck(addedTargets);
      }
    });

    mutationObserver.observe(document.body, {
      childList: true,
      subtree: true,
    });

    return () => {
      rafIds.forEach((id) => cancelAnimationFrame(id));
      clearTimeout(safetyTimer);
      mutationObserver.disconnect();
      observer.disconnect();
    };
  }, [pageKey, splashDone]);
}
