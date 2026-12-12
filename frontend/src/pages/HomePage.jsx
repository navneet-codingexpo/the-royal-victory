import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../components/Button';
import EventsPreview from '../components/EventsPreview';
import Icon from '../components/Icon';
import SectionHeading from '../components/SectionHeading';
import SocialFeeds from '../components/SocialFeeds';
import Seo from '../components/Seo';
import StatCounter from '../components/StatCounter';
import { brand } from '../content/brand';
import { homeContent } from '../content/home';
import { useBlogFeed } from '../hooks/useBlogFeed';
import { usePublishedEvents } from '../hooks/usePublishedEvents';
import { usePublishedGallery } from '../hooks/usePublishedGallery';
import { galleryGroups } from '../utils/galleryGroups';
import './HomePage.css';

function JournalCard({ post, featured = false }) {
  return (
    <Link
      className={`home-journal__card${featured ? ' home-journal__card--feature' : ' home-journal__card--compact'}`}
      to={`/blogs/${post.slug}`}
    >
      <img src={post.image} alt={post.imageAlt} />
      <div className="home-journal__body">
        <p className="home-journal__meta">
          <span>{post.categoryLabel}</span>
          <time>{post.date}</time>
        </p>
        <h3>{post.title}</h3>
        <p>{post.excerpt}</p>
        <span className="home-journal__more">Read the story</span>
      </div>
    </Link>
  );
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
  } = homeContent;

  const { items: publishedEvents } = usePublishedEvents();
  const { items: publishedGallery } = usePublishedGallery();
  const galleryItems = publishedGallery ?? gallery.items;
  const { posts: journalPosts, ready: blogsReady } = useBlogFeed();
  const latestStories = journalPosts.slice(0, 3);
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

      <section className="why-trv" aria-labelledby="highlights-heading">
        <div className="container why-trv__intro">
          <div className="why-trv__copy">
            <div>
              <p className="why-trv__eyebrow">{highlights.eyebrow}</p>
              <h2 id="highlights-heading">{highlights.title}</h2>
            </div>
            <div className="why-trv__aside">
              <p className="why-trv__kicker">{highlights.kicker}</p>
              {highlights.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </div>
          <ul className="why-trv__promises">
            {highlights.promises.map((promise, index) => (
              <li key={promise}>
                <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                {promise}
              </li>
            ))}
          </ul>
        </div>

        <div className="container why-trv__difference">
          <h3>{highlights.differenceTitle}</h3>
          <ol className="why-trv__grid">
            {highlights.items.map((item, index) => (
              <li key={item.id}>
                <span className="why-trv__num" aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <h4>{item.title}</h4>
                <p className="why-trv__line">{item.line}</p>
                <p>{item.description}</p>
              </li>
            ))}
          </ol>
        </div>

        <div className="why-trv__philosophy">
          <div className="container why-trv__philosophy-grid">
            <div>
              <p className="why-trv__eyebrow">{highlights.philosophy.eyebrow}</p>
              <p className="why-trv__statement">{highlights.philosophy.statement}</p>
              {highlights.philosophy.paragraphs.map((paragraph) => (
                <p key={paragraph} className="why-trv__philosophy-copy">
                  {paragraph}
                </p>
              ))}
            </div>
            <div className="why-trv__philosophy-aside">
              <p className="why-trv__invite">{highlights.philosophy.invitation}</p>
              <p className="why-trv__invite why-trv__invite--soft">
                {highlights.philosophy.invitationLine}
              </p>
              <p className="why-trv__close">{highlights.philosophy.close}</p>
              <div className="why-trv__actions">
                <Button to={highlights.philosophy.actions[0].to}>
                  {highlights.philosophy.actions[0].label}
                </Button>
                <Button to={highlights.philosophy.actions[1].to} variant="ghost">
                  {highlights.philosophy.actions[1].label}
                </Button>
              </div>
              <p className="why-trv__mantra">{highlights.philosophy.mantra}</p>
            </div>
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
          {galleryItems.length ? (
            <div className="gallery-grid">
              {galleryGroups(galleryItems).map((group) => (
                <figure key={group.id} className="gallery-card">
                  <div className="gallery-card__strip" tabIndex={0} aria-label={`${group.caption} photos`}>
                    {group.photos.map((item) => (
                      <img key={item.id} src={item.src} alt={item.alt} width="800" height="600" loading="lazy" />
                    ))}
                  </div>
                  <figcaption>{group.caption}</figcaption>
                </figure>
              ))}
            </div>
          ) : (
            <p className="gallery-empty">Published photos will appear here.</p>
          )}
        </div>
      </section>

      <EventsPreview content={{ ...featuredEvents, items: publishedEvents }} />

      <SocialFeeds facebookUrl={brand.social.facebook} />

      <section className="section section--tint home-journal" aria-labelledby="updates-heading">
        <div className="container">
          <div className="section-head-row">
            <SectionHeading
              id="updates-heading"
              eyebrow="Blogs"
              title="Latest stories"
              intro="Leadership, training, and gathering notes from the team."
            />
            <Button to="/blogs" variant="secondary" className="section-head-row__cta">
              All blogs
            </Button>
          </div>
          {blogsReady && latestStories.length === 0 ? (
            <p className="home-journal__empty">Published stories will appear here.</p>
          ) : (
            <div className="home-journal__layout">
              {latestStories[0] ? <JournalCard post={latestStories[0]} featured /> : null}
              {latestStories.length > 1 ? (
                <div className="home-journal__side">
                  {latestStories.slice(1).map((post) => (
                    <JournalCard key={post.slug} post={post} />
                  ))}
                </div>
              ) : null}
            </div>
          )}
        </div>
      </section>

    </>
  );
}
