import processForaging from '../assets/process-foraging.jpg';
import processAlchemy from '../assets/process-alchemy.jpg';
import processHarvest from '../assets/process-harvest.jpg';
import '../styles/process-section.css';

const PROCESS_STEPS = [
  {
    number: 1,
    stepLabel: 'STEP 01',
    title: 'Foraging & Collection',
    subtitle: 'NECTAR GATHERING',
    description:
      "Our bees tirelessly visit vibrant wildflowers from dawn until dusk. They gather the finest nectar, nature's sweet essence, beginning the journey from bloom to hive.",
    tamilTitle: 'பூக்களை உற்பத்தி செய்யும் தேன்',
    tamilText:
      'தேனீக்கள் அதிகாலை முதல் மாலை வரை மலர்களில் இருந்து தூய தேனைச் சேகரிக்கின்றன, இதுவே இயற்கையின் இனிய பயணத்தின் தொடக்கம்.',
    image: processForaging,
    imageAlt: 'Honeybees gathering nectar from golden wildflowers at the hive',
    align: 'left',
  },
  {
    number: 2,
    stepLabel: 'STEP 02',
    title: 'The Hive Alchemy',
    subtitle: 'ENZYMATIC TRANSFORMATION',
    description:
      'Deep inside the honeycomb, enzymes are added and moisture is reduced. This natural alchemy transforms thin nectar into rich, golden honey.',
    tamilTitle: 'தேன் கூட்டிற்குள் மாற்றம்',
    tamilText:
      'தேனீக்கள் பூக்களின் ஆழத்தில் தேனைச் சோதிக்கின்றன, இயற்கையின் அறையில் இனிமையை மாற்றுகின்றன.',
    image: processAlchemy,
    imageAlt: 'Beekeeper calmly inspecting wooden beehives in golden sunlight',
    align: 'right',
  },
  {
    number: 3,
    stepLabel: 'STEP 03',
    title: 'Harvesting Gold',
    subtitle: 'PURE EXTRACTION',
    description:
      'Once the honey reaches perfection, the bees seal the cells with wax. We harvest this liquid gold with care, ensuring every drop retains its medicinal value.',
    tamilTitle: 'தேன் நிறைவைச் சேகரித்தல்',
    tamilText:
      'தேனீக்கள் பூக்களிலிருந்து அமிர்தத்தை மிக நுணுக்கமாகச் சேகரிக்கின்றன, அதைத் தங்க நிறமாக மாற்றுகின்றன.',
    image: processHarvest,
    imageAlt: 'Beekeeper lifting a fresh golden honeycomb frame from the hive',
    align: 'left',
  },
];

export default function ProcessSection() {
  return (
    <section
      className="process-section"
      id="about"
      aria-labelledby="process-heading"
    >
      <div className="process-inner">
        <header className="process-header">
          <p className="process-eyebrow">OUR PROCESS</p>
          <h2 id="process-heading" className="process-title">
            From <em>Hive</em> to Home
          </h2>
          <p className="process-subtitle">
            A journey of purity, patience, and passion.
          </p>
        </header>

        <div className="process-timeline">
          <div className="process-line" aria-hidden="true" />

          {PROCESS_STEPS.map((step) => {
            const isLeft = step.align === 'left';
            return (
              <div
                key={step.number}
                className={`process-row process-row--${step.align}`}
              >
                <div className="process-col process-col--primary">
                  {isLeft ? (
                    <article className="process-card">
                      <p className="process-step-label">{step.stepLabel}</p>
                      <h3 className="process-card-title">{step.title}</h3>
                      <p className="process-card-sub">{step.subtitle}</p>
                      <span className="process-divider" aria-hidden="true" />
                      <p className="process-card-desc">{step.description}</p>
                      <div className="process-tamil-box">
                        <p className="process-tamil-title">{step.tamilTitle}</p>
                        <p className="process-tamil-text">{step.tamilText}</p>
                      </div>
                    </article>
                  ) : (
                    <div className="process-hex-wrap">
                      <div className="process-hex">
                        <img
                          src={step.image}
                          alt={step.imageAlt}
                          className="process-hex-img"
                          loading="lazy"
                        />
                      </div>
                    </div>
                  )}
                </div>

                <div className="process-marker-col" aria-hidden="true">
                  <div className="process-marker">
                    <span>{step.number}</span>
                  </div>
                </div>

                <div className="process-col process-col--secondary">
                  {isLeft ? (
                    <div className="process-hex-wrap">
                      <div className="process-hex">
                        <img
                          src={step.image}
                          alt={step.imageAlt}
                          className="process-hex-img"
                          loading="lazy"
                        />
                      </div>
                    </div>
                  ) : (
                    <article className="process-card">
                      <p className="process-step-label">{step.stepLabel}</p>
                      <h3 className="process-card-title">{step.title}</h3>
                      <p className="process-card-sub">{step.subtitle}</p>
                      <span className="process-divider" aria-hidden="true" />
                      <p className="process-card-desc">{step.description}</p>
                      <div className="process-tamil-box">
                        <p className="process-tamil-title">{step.tamilTitle}</p>
                        <p className="process-tamil-text">{step.tamilText}</p>
                      </div>
                    </article>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
