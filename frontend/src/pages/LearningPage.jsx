import Button from '../components/Button';
import Icon from '../components/Icon';
import PageHero from '../components/PageHero';
import Seo from '../components/Seo';
import { learningContent } from '../content/learning';
import './LearningPage.css';

export default function LearningPage() {
  const { hero, intro, modulesTitle, modules, journey, commitment } = learningContent;

  return (
    <>
      <Seo
        title="Learning & Development"
        description="Twelve structured training modules from Team Royal Victory Dream Riders, from business foundations to advanced leadership."
      />

      <PageHero
        eyebrow={hero.eyebrow}
        title={hero.title}
        text={hero.text}
      />

      <section className="section learn-intro">
        <div className="container learn-intro__grid">
          <div>
            {intro.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <figure className="learn-intro__photo">
            <img src={intro.image} alt={intro.imageAlt} />
          </figure>
        </div>
      </section>

      <section className="section learn-modules" aria-labelledby="modules-heading">
        <div className="container">
          <h2 id="modules-heading">{modulesTitle}</h2>
          <ol className="learn-modules__grid">
            {modules.map((module, index) => (
              <li key={module.id}>
                <div className="learn-module__top">
                  <span className="learn-module__num" aria-hidden="true">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="learn-module__icon" aria-hidden="true">
                    <Icon name={module.icon} />
                  </span>
                </div>
                <h3>{module.title}</h3>
                <p className="learn-module__line">{module.line}</p>
                <p>{module.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="learn-journey" aria-labelledby="journey-heading">
        <div className="container learn-journey__grid">
          <figure className="learn-journey__photo">
            <img src={journey.image} alt={journey.imageAlt} />
          </figure>
          <div>
            <h2 id="journey-heading">{journey.title}</h2>
            <ol className="learn-path">
              {journey.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            <p>{journey.text}</p>
          </div>
        </div>
      </section>

      <section className="learn-close" aria-labelledby="commitment-heading">
        <div className="container learn-close__inner">
          <div>
            <h2 id="commitment-heading">{commitment.title}</h2>
            {commitment.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <div className="learn-close__aside">
            <p className="learn-close__mantra">{commitment.mantra}</p>
            <p className="learn-close__brand">{commitment.brand}</p>
            <p className="learn-close__line">{commitment.close}</p>
            <p className="learn-close__together">{commitment.together}</p>
            <Button to="/join-our-team">Join our team</Button>
          </div>
        </div>
      </section>
    </>
  );
}
