import { useRef } from 'react';
import CircularCarousel from './CircularCarousel.jsx';
import '../styles/harvest-gallery.css';

const slideModules = import.meta.glob('../assets/Slide/*.png', {
  eager: true,
  import: 'default',
});

const GALLERY_ITEMS = Object.entries(slideModules)
  .map(([path, src]) => {
    const match = path.match(/(\d+)\.png$/);
    const num = match ? Number(match[1]) : 0;
    return {
      num,
      src,
      alt: `FutureNature Harvest ${String(num).padStart(2, '0')}`,
      title: `Harvest ${String(num).padStart(2, '0')}`,
      subtitle: 'FutureNature Apiary',
    };
  })
  .sort((a, b) => a.num - b.num)
  .slice(0, 10)
  .map(({ src, alt, title, subtitle }) => ({ src, alt, title, subtitle }));

export default function HarvestGallery() {
  const carouselRef = useRef(null);

  return (
    <section
      className="gallery-section"
      id="hives"
      aria-labelledby="harvest-gallery-heading"
    >
      <div className="gallery-inner">
        <header className="gallery-header">
          <p className="gallery-eyebrow">OUR HARVEST COLLECTION</p>
          <h2 id="harvest-gallery-heading" className="gallery-title">
            Pure From the Hive
          </h2>
        </header>

        <div className="gallery-stage">
          <button
            type="button"
            className="gallery-nav-arrow gallery-nav-arrow--prev"
            aria-label="Previous image"
            onClick={() => carouselRef.current?.prev()}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>

          <CircularCarousel
            ref={carouselRef}
            items={GALLERY_ITEMS}
            preset="cylinder"
            intro="rise"
            cardWidth={310}
            aspectRatio={1.08}
            gap={36}
            perspective={2200}
            autoplay="off"
            fadeColor="rgb(242, 232, 216)"
            depthFade={0.42}
            innerShade={0.82}
            cornerRadius={16}
            captions
          />

          <button
            type="button"
            className="gallery-nav-arrow gallery-nav-arrow--next"
            aria-label="Next image"
            onClick={() => carouselRef.current?.next()}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
}
