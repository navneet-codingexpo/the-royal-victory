import { useEffect, useState } from 'react';
import Button from '../components/Button';
import Card from '../components/Card';
import EventsPreview from '../components/EventsPreview';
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

  const slides = hero.slides ?? [];
  const [activeSlide, setActiveSlide] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (slides.length < 2 || paused) return undefined;
    const timer = window.setInterval(() => {
      setActiveSlide((current) => (current + 1) % slides.length);
    }, hero.slideIntervalMs || 5500);
    return () => window.clearInterval(timer);
  }, [slides.length, paused, hero.slideIntervalMs]);

  const goToSlide = (index) => {
    setActiveSlide((index + slides.length) % slides.length);
  };

  return (
    <>
      <Seo title="Home" description={brand.seo.defaultDescription} />

      <section
        className="hero"
        aria-labelledby="hero-heading"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <div className="hero__backdrop" aria-hidden="true">
          {slides.map((slide, index) => (
            <img
              key={slide.id}
              className={`hero__atmosphere${index === activeSlide ? ' is-active' : ''}`}
              src={slide.src}
              alt=""
              width="1920"
              height="1080"
              style={{ objectPosition: slide.position || 'center center' }}
            />
          ))}
          <div className="hero__veil" />
          <div className="hero__shine" />
        </div>

        <div className="container hero__shell">
          <div className="hero__copy">
            <p className="hero__eyebrow reveal">{hero.eyebrow}</p>

            <h1 id="hero-heading" className="hero__brand reveal delay-1">
              <span className="hero__brand-line">{hero.brandLine1}</span>
              <span className="hero__brand-accent">{hero.brandLine2}</span>
            </h1>

            <span className="hero__divider reveal delay-1" aria-hidden="true" />

            <p className="hero__headline reveal delay-2">
              {hero.headlineLines.map((line) => (
                <span key={line} className="hero__headline-line">
                  {line}
                </span>
              ))}
            </p>

            <p className="hero__positioning reveal delay-3">{hero.positioning}</p>

            <div className="hero__actions reveal delay-4">
              <Button to={hero.primaryCta.to} size="lg" className="hero__btn-primary">
                {hero.primaryCta.label}
                <span aria-hidden="true"> →</span>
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

            <p className="hero__support reveal delay-4">{hero.support}</p>
          </div>
        </div>

        {slides.length > 1 ? (
          <div className="hero__slider-controls">
            <button
              type="button"
              className="hero__slider-arrow"
              aria-label="Previous slide"
              onClick={() => goToSlide(activeSlide - 1)}
            >
              ‹
            </button>
            <div className="hero__dots" role="tablist" aria-label="Banner slides">
              {slides.map((slide, index) => (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={index === activeSlide}
                  aria-label={`Show slide ${index + 1}`}
                  className={`hero__dot${index === activeSlide ? ' is-active' : ''}`}
                  onClick={() => goToSlide(index)}
                />
              ))}
            </div>
            <button
              type="button"
              className="hero__slider-arrow"
              aria-label="Next slide"
              onClick={() => goToSlide(activeSlide + 1)}
            >
              ›
            </button>
          </div>
        ) : null}

        <div className="hero__float" aria-label="Quick contact">
          <a
            className="hero__float-btn hero__float-btn--whatsapp"
            href={`https://wa.me/${brand.contact.phone.replace(/\D/g, '')}`}
            target="_blank"
            rel="noreferrer"
            aria-label="Chat on WhatsApp"
          >
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
              <path
                fill="currentColor"
                d="M12.04 2C6.58 2 2.15 6.4 2.15 11.83c0 1.96.52 3.8 1.44 5.4L2 22l4.92-1.55a10 10 0 0 0 5.12 1.4h.01c5.46 0 9.89-4.4 9.89-9.83C21.94 6.4 17.5 2 12.04 2Zm5.75 14.05c-.24.67-1.4 1.23-1.93 1.31-.5.07-1.13.1-1.82-.11-.42-.13-.96-.31-1.65-.61-2.9-1.26-4.78-4.2-4.93-4.4-.14-.2-1.18-1.57-1.18-3 0-1.42.74-2.12 1-2.41.26-.29.57-.36.76-.36h.55c.18 0 .42-.07.65.5.24.58.81 2 .88 2.14.07.14.12.31.02.5-.1.2-.14.31-.28.48-.14.16-.3.37-.42.5-.14.14-.28.29-.12.56.16.28.7 1.15 1.5 1.86 1.03.92 1.9 1.2 2.17 1.34.27.14.43.12.59-.07.16-.2.67-.78.85-1.05.18-.27.36-.22.6-.13.24.09 1.54.73 1.8.86.27.13.44.2.51.31.07.11.07.64-.17 1.31Z"
              />
            </svg>
          </a>
          <a
            className="hero__float-btn hero__float-btn--call"
            href={`tel:${brand.contact.phone}`}
            aria-label={`Call ${brand.contact.phone}`}
          >
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3.1-8.7A2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.3 1.8.6 2.6a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.5-1.1a2 2 0 0 1 2.1-.4c.8.3 1.7.5 2.6.6a2 2 0 0 1 1.7 2Z" />
            </svg>
          </a>
        </div>
      </section>

      <section className="stats-band" aria-labelledby="stats-heading">
        <div className="container stats-band__inner">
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
                unit={item.unit}
                label={item.label}
                note={item.note}
                display={item.display}
              />
            ))}
          </div>
          {stats.closing && (
            <p className="stats-band__closing">
              <span>{stats.closing}</span>
            </p>
          )}
        </div>
      </section>

      <section className="section intro-story" aria-labelledby="intro-story-heading">
        <div className="intro-story__glow" aria-hidden="true" />
        <div className="container intro-story__shell">
          <div className="intro-story__copy">
            <p className="intro-story__watermark" aria-hidden="true">
              Learn
            </p>
            <p className="intro-story__eyebrow">{introStory.eyebrow}</p>
            <h2 id="intro-story-heading" className="intro-story__title">
              {introStory.title}
            </h2>

            <ul className="intro-story__principles">
              {introStory.principles.map((principle, index) => (
                <li key={principle}>
                  <span className="intro-story__principle-mark" aria-hidden="true">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span>{principle}</span>
                </li>
              ))}
            </ul>

            <div className="intro-story__body">
              {introStory.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>

            <div className="intro-story__mantra-wrap">
              <p className="intro-story__mantra">{introStory.closing}</p>
            </div>

            <div className="intro-story__actions">
              <Button to={introStory.primaryCta.to}>{introStory.primaryCta.label}</Button>
            </div>
          </div>

          <aside className="intro-story__panel" aria-label={introStory.focusTitle}>
            <div className="intro-story__panel-head">
              <p className="intro-story__panel-label">{introStory.focusTitle}</p>
              <span className="intro-story__panel-count" aria-hidden="true">
                06
              </span>
            </div>
            <div className="intro-story__pillars" role="list">
              {introStory.pillars.map((pillar, index) => (
                <article
                  key={pillar.id}
                  className="intro-story__pillar"
                  role="listitem"
                  style={{ '--pillar-delay': `${index * 60}ms` }}
                >
                  <span className="intro-story__pillar-index" aria-hidden="true">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="intro-story__icon" aria-hidden="true">
                    <Icon name={pillar.icon} />
                  </span>
                  <div className="intro-story__pillar-copy">
                    <h3>{pillar.title}</h3>
                    <p>{pillar.text}</p>
                  </div>
                </article>
              ))}
            </div>
          </aside>
        </div>
      </section>

      <section className="section section--tint what-we-do" aria-labelledby="what-we-do-heading">
        <div className="container">
          <div className="what-we-do__split">
            <div className="what-we-do__main">
              <SectionHeading id="what-we-do-heading" title={whatWeDo.title} />
              <p className="what-we-do__tagline">{whatWeDo.tagline}</p>
              <div className="what-we-do__copy">
                {whatWeDo.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </div>
            <figure className="what-we-do__media">
              <img
                src="/what-we-do.jpg"
                alt="Team Royal Victory Dream Riders celebration gathering"
                width="1024"
                height="681"
              />
            </figure>
          </div>
        </div>
      </section>

      <section className="section approach-section" aria-labelledby="programs-heading">
        <div className="container">
          <SectionHeading
            id="programs-heading"
            eyebrow={programs.eyebrow}
            title={programs.title}
          />
          <div className="approach-section__copy">
            {programs.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <div className="program-grid program-grid--approach">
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

      <EventsPreview content={featuredEvents} />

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
