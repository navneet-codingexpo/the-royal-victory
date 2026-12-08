import Button from '../components/Button';
import Card from '../components/Card';
import Icon from '../components/Icon';
import SectionHeading from '../components/SectionHeading';
import Seo from '../components/Seo';
import StatCounter from '../components/StatCounter';
import { brand } from '../content/brand';
import { homeContent } from '../content/home';
import './HomePage.css';

function formatDate(iso) {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export default function HomePage() {
  const {
    hero,
    stats,
    introStory,
    whatWeDo,
    programs,
    highlights,
    gallery,
    featuredEvents,
    latestUpdates,
  } = homeContent;

  return (
    <>
      <Seo title="Home" description={brand.seo.defaultDescription} />

      <section className="hero" aria-labelledby="hero-heading">
        <div className="hero__backdrop" aria-hidden="true">
          <img
            className="hero__atmosphere"
            src="/hero-banner.png"
            alt=""
            width="1920"
            height="1080"
          />
          <div className="hero__veil" />
          <div className="hero__shine" />
        </div>

        <div className="container hero__shell">
          <div className="hero__copy">
            <p className="hero__eyebrow reveal">{hero.eyebrow}</p>
            <p className="hero__brand reveal delay-1">{brand.name}</p>
            <span className="hero__ornament reveal delay-1" aria-hidden="true" />
            <h1 id="hero-heading" className="hero__headline reveal delay-2">
              Build clarity. Grow leaders. Strengthen your team.
            </h1>
            <p className="hero__intro reveal delay-3">{hero.introduction}</p>
            <div className="hero__actions reveal delay-4">
              <Button to={hero.primaryCta.to} size="lg" className="hero__btn-primary">
                {hero.primaryCta.label}
              </Button>
              <Button
                to={hero.secondaryCta.to}
                variant="ghost"
                size="lg"
                className="hero__btn-secondary"
              >
                {hero.secondaryCta.label}
              </Button>
            </div>
            <ul className="hero__pillars reveal delay-4">
              <li>
                <Icon name="education" />
                <span>Education</span>
              </li>
              <li>
                <Icon name="training" />
                <span>Training</span>
              </li>
              <li>
                <Icon name="community" />
                <span>Community</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section className="stats-band" aria-labelledby="stats-heading">
        <div className="container">
          <SectionHeading
            id="stats-heading"
            title={stats.title}
            intro={stats.intro}
            align="center"
          />
          <div className="stats-band__grid">
            {stats.items.map((item) => (
              <StatCounter
                key={item.id}
                value={item.value}
                suffix={item.suffix}
                label={item.label}
                note={item.note}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="section intro-story" aria-labelledby="intro-story-heading">
        <div className="container intro-story__grid">
          <div>
            <SectionHeading id="intro-story-heading" title={introStory.title} />
            <p className="intro-story__text">{introStory.text}</p>
            <Button to={introStory.cta.to}>{introStory.cta.label}</Button>
          </div>
          <ul className="intro-story__points">
            {introStory.points.map((point) => (
              <li key={point.id}>
                <span className="intro-story__icon" aria-hidden="true">
                  <Icon name={point.icon} />
                </span>
                <span>{point.label}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section section--tint" aria-labelledby="what-we-do-heading">
        <div className="container">
          <SectionHeading
            id="what-we-do-heading"
            title={whatWeDo.title}
            intro={whatWeDo.intro}
          />
          <div className="card-grid">
            {whatWeDo.items.map((item) => (
              <Card
                key={item.id}
                title={item.title}
                icon={<Icon name={item.icon} />}
              >
                <p>{item.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="programs-heading">
        <div className="container">
          <SectionHeading
            id="programs-heading"
            eyebrow={programs.eyebrow}
            title={programs.title}
            intro={programs.intro}
          />
          <div className="program-grid">
            {programs.items.map((item, index) => (
              <article key={item.id} className="program-card">
                <div className="program-card__top">
                  <span className="program-card__icon" aria-hidden="true">
                    <Icon name={item.icon} />
                  </span>
                  <span className="program-card__index" aria-hidden="true">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                </div>
                <h3 className="program-card__title">{item.title}</h3>
                <p className="program-card__text">{item.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--tint" aria-labelledby="highlights-heading">
        <div className="container">
          <SectionHeading
            id="highlights-heading"
            title={highlights.title}
            intro={highlights.intro}
          />
          <div className="highlight-grid">
            {highlights.items.map((item, index) => (
              <article key={item.id} className="highlight">
                <div className="highlight__top">
                  <span className="highlight__icon" aria-hidden="true">
                    <Icon name={item.icon} />
                  </span>
                  <span className="highlight__index" aria-hidden="true">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                </div>
                <h3 className="highlight__title">{item.title}</h3>
                <p>{item.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section gallery-section" aria-labelledby="gallery-heading">
        <div className="container">
          <div className="section-head-row">
            <SectionHeading
              id="gallery-heading"
              title={gallery.title}
              intro={gallery.intro}
            />
            <Button to={gallery.cta.to} variant="secondary" className="section-head-row__cta">
              {gallery.cta.label}
            </Button>
          </div>
          <div className="gallery-grid">
            {gallery.items.map((item) => (
              <figure key={item.id} className="gallery-card">
                <img src={item.src} alt={item.alt} width="800" height="600" loading="lazy" />
                <figcaption>{item.caption}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--tint" aria-labelledby="events-preview-heading">
        <div className="container">
          <div className="section-head-row">
            <SectionHeading
              id="events-preview-heading"
              title={featuredEvents.title}
              intro={featuredEvents.intro}
            />
            <Button to={featuredEvents.cta.to} variant="secondary" className="section-head-row__cta">
              {featuredEvents.cta.label}
            </Button>
          </div>
          <div className="event-preview-grid">
            {featuredEvents.items.map((item) => (
              <article key={item.id} className="event-preview">
                <p className="event-preview__date">{item.dateLabel}</p>
                <h3>{item.title}</h3>
                <p className="event-preview__place">
                  <Icon name="map" />
                  <span>{item.place}</span>
                </p>
                <Button
                  to={featuredEvents.registerTo}
                  variant="secondary"
                  size="sm"
                  className="event-preview__register"
                >
                  Register
                </Button>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--tint" aria-labelledby="updates-heading">
        <div className="container">
          <SectionHeading
            id="updates-heading"
            title={latestUpdates.title}
            intro={latestUpdates.intro}
          />
          <div className="updates-grid">
            {latestUpdates.items.map((item) => (
              <Card
                key={item.id}
                title={item.title}
                tag={item.tag}
                meta={formatDate(item.date)}
              >
                <p>{item.summary}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

    </>
  );
}
