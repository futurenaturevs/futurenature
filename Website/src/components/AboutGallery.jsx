import OrbitImages from './OrbitImages.jsx';
import '../styles/harvest-gallery.css';

const galleryModules = import.meta.glob(
  '../assets/Gallery/*.{jpg,jpeg,png,webp}',
  {
    eager: true,
    import: 'default',
  }
);

const GALLERY_IMAGES = Object.entries(galleryModules)
  .map(([path, src]) => {
    const file = path.split('/').pop() || '';
    const numMatch = file.match(/(\d+)/);
    const num = numMatch ? Number(numMatch[1]) : 0;
    return {
      num,
      src,
      alt: `FutureNature apiary moment ${num || file}`,
    };
  })
  .sort((a, b) => a.num - b.num)
  .map(({ src, alt }) => ({ src, alt }));

export default function AboutGallery() {
  if (GALLERY_IMAGES.length === 0) return null;

  return (
    <section
      className="gallery-section"
      id="about-gallery"
      aria-labelledby="about-gallery-heading"
    >
      <div className="gallery-inner">
        <header className="gallery-header">
          <p className="gallery-eyebrow">INSIDE OUR APIARY</p>
          <h2 id="about-gallery-heading" className="gallery-title">
            Our Gallery
          </h2>
        </header>

        <div className="about-orbit-wrap">
          <OrbitImages
            images={GALLERY_IMAGES}
            shape="ellipse"
            baseWidth={1400}
            radiusX={520}
            radiusY={135}
            rotation={-6}
            duration={34}
            itemSize={185}
            itemRadius={18}
            depth={0.65}
            shadow={0.35}
            showPath
            pathColor="rgba(169, 99, 23, 0.28)"
            pathWidth={1.5}
            centerContent={
              <span className="orbit-gallery-label">Moments</span>
            }
          />
        </div>
      </div>
    </section>
  );
}
