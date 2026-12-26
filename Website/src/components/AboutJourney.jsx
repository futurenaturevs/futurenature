import processForaging from '../assets/process-foraging.jpg';
import processAlchemy from '../assets/process-alchemy.jpg';
import processHarvest from '../assets/process-harvest.jpg';
import '../styles/about-journey.css';

const JOURNEY_STEPS = [
  {
    number: '01',
    stepLabel: 'STEP 01',
    principleTitle: 'Unheated Purity',
    principleText:
      'Every batch is cold-extracted and gently strained so natural pollen, live enzymes, and delicate floral notes remain intact.',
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
    number: '02',
    stepLabel: 'STEP 02',
    principleTitle: 'Ethical Beekeeping',
    principleText:
      'We always leave abundant honey stores for our colonies, placing bee health and biodiversity ahead of harvest volume.',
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
    number: '03',
    stepLabel: 'STEP 03',
    principleTitle: 'Small-Batch Care',
    principleText:
      'Bottled seasonally in glass jars directly from single-origin apiaries — traceable, honest, and slow by nature.',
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

function JourneyCard({ step }) {
  return (
    <article className="journey-card">
      <div className="journey-card-top">
        <span className="journey-num-badge" aria-hidden="true">
          {step.number}
        </span>
        <div className="journey-meta-group">
          <p className="journey-step-label">{step.stepLabel}</p>
          <p className="journey-card-sub">{step.subtitle}</p>
        </div>
      </div>

      <h3 className="journey-card-title">{step.title}</h3>
      <span className="journey-divider" aria-hidden="true" />

      <div className="journey-principle">
        <p className="journey-principle-kicker">
          PRINCIPLE {step.number} · {step.principleTitle}
        </p>
        <p className="journey-principle-text">{step.principleText}</p>
      </div>

      <p className="journey-card-desc">{step.description}</p>

      <div className="journey-tamil-box">
        <p className="journey-tamil-title">{step.tamilTitle}</p>
        <p className="journey-tamil-text">{step.tamilText}</p>
      </div>
    </article>
  );
}

function JourneyHex({ step }) {
  return (
    <div className="journey-hex-wrap">
      <div className="journey-hex">
        <img
          src={step.image}
          alt={step.imageAlt}
          className="journey-hex-img"
          loading="lazy"
        />
      </div>
    </div>
  );
}

export default function AboutJourney() {
  return (
    <section
      className="about-journey"
      id="journey"
      aria-labelledby="about-journey-heading"
    >
      <div className="journey-inner">
        <header className="journey-header">
          <p className="journey-eyebrow">OUR PROMISE &amp; PROCESS</p>
          <h2 id="about-journey-heading" className="journey-title">
            From <em>Hive</em> to Home
          </h2>
          <p className="journey-subtitle">
            Three guiding principles lived out through every stage of our
            harvest.
          </p>
        </header>

        <div className="journey-timeline">
          <div className="journey-line" aria-hidden="true" />

          {JOURNEY_STEPS.map((step) => {
            const isLeft = step.align === 'left';
            return (
              <div
                key={step.number}
                className={`journey-row journey-row--${step.align}`}
              >
                <div className="journey-col journey-col--primary">
                  {isLeft ? (
                    <JourneyCard step={step} />
                  ) : (
                    <JourneyHex step={step} />
                  )}
                </div>

                <div className="journey-marker-col" aria-hidden="true">
                  <div className="journey-marker">
                    <span>{step.number}</span>
                  </div>
                </div>

                <div className="journey-col journey-col--secondary">
                  {isLeft ? (
                    <JourneyHex step={step} />
                  ) : (
                    <JourneyCard step={step} />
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
