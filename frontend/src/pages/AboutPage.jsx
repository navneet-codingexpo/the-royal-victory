import Button from '../components/Button';
import Icon from '../components/Icon';
import SectionHeading from '../components/SectionHeading';
import Seo from '../components/Seo';
import { brand } from '../content/brand';
import { aboutContent } from '../content/about';
import '../components/PageHero.css';
import './AboutPage.css';

export default function AboutPage() {
  const {
    pageIntro,
    whatWeDo,
    ourApproach,
    visionMission,
    businessPartner,
    leadership,
    coreValues,
    teamCulture,
  } = aboutContent;

  return (
    <>
      <Seo
        title="About Us"
        description="About The Royal Victory — founders, vision, mission, pan-India events, and community culture in direct selling education."
      />

      <section className="page-hero about-hero" aria-labelledby="about-heading">
        <div className="container about-hero__shell">
          <div className="about-hero__copy">
            <p className="page-hero__eyebrow">{pageIntro.eyebrow}</p>
            <h1 id="about-heading">{pageIntro.title}</h1>
            <p className="page-hero__text">{pageIntro.text}</p>
            <div className="about-hero__actions">
              <Button to="/contact" size="lg">
                Contact Us
              </Button>
              <Button to="/events-media" variant="secondary" size="lg" className="btn--on-dark">
                View Events
              </Button>
            </div>
          </div>

          <div className="about-hero__media" aria-hidden="true">
            <figure className="about-hero__shot about-hero__shot--main">
              <img src="/gallery/01.jpg" alt="" width="960" height="640" />
            </figure>
            <figure className="about-hero__shot about-hero__shot--top">
              <img src="/hero-event-1.png" alt="" width="640" height="420" />
            </figure>
            <figure className="about-hero__shot about-hero__shot--bottom">
              <img src="/gallery/03.jpg" alt="" width="640" height="420" />
            </figure>
          </div>
        </div>
      </section>

      <section className="section section--tint about-what-we-do" aria-labelledby="about-what-heading">
        <div className="container">
          <div className="about-what-we-do__split">
            <div className="about-what-we-do__main">
              <SectionHeading id="about-what-heading" title={whatWeDo.title} />
              <p className="about-what-we-do__tagline">{whatWeDo.tagline}</p>
              <div className="about-what-we-do__copy">
                {whatWeDo.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </div>
            <figure className="about-what-we-do__media">
              <img
                src={whatWeDo.image.src}
                alt={whatWeDo.image.alt}
                width="1024"
                height="681"
              />
            </figure>
          </div>
        </div>
      </section>

      <section className="section about-approach" aria-labelledby="about-approach-heading">
        <div className="container">
          <SectionHeading
            id="about-approach-heading"
            eyebrow={ourApproach.eyebrow}
            title={ourApproach.title}
          />
          <div className="about-approach__copy">
            {ourApproach.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <div className="about-approach__grid">
            {ourApproach.items.map((item, index) => (
              <article key={item.id} className="about-approach__card">
                <div className="about-approach__card-top">
                  <span className="about-approach__icon" aria-hidden="true">
                    <Icon name={item.icon} />
                  </span>
                  <span className="about-approach__index" aria-hidden="true">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                </div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--tint" aria-labelledby="vision-mission-heading">
        <div className="container">
          <SectionHeading
            id="vision-mission-heading"
            title={visionMission.title}
            intro={visionMission.intro}
            align="center"
          />
          <div className="vm-grid">
            <article className="vm-card vm-card--vision">
              <div className="vm-card__icon" aria-hidden="true">
                <Icon name="vision" />
              </div>
              <p className="vm-card__eyebrow">Vision</p>
              <h3>{visionMission.vision.title}</h3>
              <p>{visionMission.vision.text}</p>
            </article>
            <article className="vm-card vm-card--mission">
              <div className="vm-card__icon" aria-hidden="true">
                <Icon name="mission" />
              </div>
              <p className="vm-card__eyebrow">Mission</p>
              <h3>{visionMission.mission.title}</h3>
              <p>{visionMission.mission.text}</p>
            </article>
          </div>
        </div>
      </section>

      <section className="section business-partner" aria-labelledby="partner-heading">
        <div className="container">
          <p className="business-partner__eyebrow">{businessPartner.eyebrow}</p>

          <div className="business-partner__panel">
            <div className="business-partner__top">
              <figure className="business-partner__logo">
                <img
                  src={businessPartner.logo.src}
                  alt={businessPartner.logo.alt}
                  width="640"
                  height="220"
                />
              </figure>
              <div className="business-partner__intro">
                <p className="business-partner__badge">Official Business Partner</p>
                <h2 id="partner-heading">{businessPartner.title}</h2>
                <p className="business-partner__lead">{businessPartner.lead}</p>
              </div>
            </div>

            <div className="business-partner__body">
              {businessPartner.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>

            <div className="business-partner__footer">
              <p className="business-partner__closing">{businessPartner.closing}</p>
              <p className="business-partner__support">{businessPartner.support}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section core-leaders" aria-labelledby="leadership-heading">
        <div className="container">
          <header className="core-leaders__header">
            <p className="core-leaders__eyebrow">Leadership</p>
            <h2 id="leadership-heading" className="core-leaders__title">
              {leadership.title}
            </h2>
            <span className="core-leaders__rule" aria-hidden="true" />
            <p className="core-leaders__intro">{leadership.intro}</p>
          </header>

          <div className="core-leaders__row">
            {brand.leadership.map((person) => (
              <article key={person.id} className="core-leader-tile">
                <div className="core-leader-tile__avatar">
                  <span className="core-leader-tile__ring" aria-hidden="true" />
                  <img
                    src={person.photo}
                    alt={person.photoAlt || person.name}
                    width="320"
                    height="320"
                    style={
                      person.photoPosition
                        ? { objectPosition: person.photoPosition }
                        : undefined
                    }
                  />
                </div>
                <div className="core-leader-tile__meta">
                  <h3>{person.name}</h3>
                  <span className="core-leader-tile__divider" aria-hidden="true" />
                  {person.role ? <p>{person.role}</p> : null}
                  {person.bio ? (
                    <p className="core-leader-tile__bio">{person.bio}</p>
                  ) : null}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section core-values" aria-labelledby="values-heading">
        <div className="container">
          <header className="core-values__header">
            <p className="core-values__eyebrow">{coreValues.eyebrow}</p>
            <h2 id="values-heading" className="core-values__title">
              {coreValues.title}
            </h2>
            <span className="core-values__ornament" aria-hidden="true" />
            <div className="core-values__intro">
              {coreValues.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </header>

          <ol className="core-values__list">
            {coreValues.items.map((value, index) => (
              <li key={value.id} className="core-values__item">
                <span className="core-values__number" aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div className="core-values__body">
                  <h3>{value.title}</h3>
                  <p>{value.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section team-culture" aria-labelledby="culture-heading">
        <div className="container team-culture__inner">
          <header className="team-culture__header">
            <p className="team-culture__eyebrow">{teamCulture.eyebrow}</p>
            <h2 id="culture-heading">{teamCulture.title}</h2>
            <span className="team-culture__ornament" aria-hidden="true" />
            <p className="team-culture__lead">{teamCulture.lead}</p>
          </header>

          <div className="team-culture__intro">
            {teamCulture.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>

          <div className="team-culture__pillars">
            {teamCulture.pillars.map((pillar) => (
              <article key={pillar.id} className="team-culture__pillar">
                <span className="team-culture__icon" aria-hidden="true">
                  <Icon name={pillar.icon} />
                </span>
                <h3>{pillar.title}</h3>
                <p>{pillar.text}</p>
              </article>
            ))}
          </div>

          <p className="team-culture__closing">{teamCulture.closing}</p>

          <div className="team-culture__actions">
            <Button to={teamCulture.primaryCta.to} size="lg">
              {teamCulture.primaryCta.label}
            </Button>
            <Button
              to={teamCulture.secondaryCta.to}
              variant="ghost"
              size="lg"
              className="team-culture__secondary"
            >
              {teamCulture.secondaryCta.label}
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
