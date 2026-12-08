import Button from '../components/Button';
import Card from '../components/Card';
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
    ourStory,
    journey,
    visionMission,
    leadership,
    panIndia,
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
              <img
                src="/gallery/01.jpg"
                alt=""
                width="960"
                height="640"
              />
            </figure>
            <figure className="about-hero__shot about-hero__shot--top">
              <img
                src="/hero-event-1.png"
                alt=""
                width="640"
                height="420"
              />
            </figure>
            <figure className="about-hero__shot about-hero__shot--bottom">
              <img
                src="/gallery/03.jpg"
                alt=""
                width="640"
                height="420"
              />
            </figure>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="about-what-heading">
        <div className="container about-two-col">
          <div className="prose-block">
            <SectionHeading id="about-what-heading" title={whatWeDo.title} />
            {whatWeDo.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <div className="about-focus-panel">
            <p className="about-focus-panel__label">Our focus</p>
            <ul>
              <li>
                <Icon name="education" />
                <span>Direct selling education</span>
              </li>
              <li>
                <Icon name="leadership" />
                <span>Leadership development</span>
              </li>
              <li>
                <Icon name="community" />
                <span>Community building</span>
              </li>
              <li>
                <Icon name="map" />
                <span>Pan-India events</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section className="section section--tint" aria-labelledby="story-heading">
        <div className="container about-split">
          <div className="about-split__copy prose-block">
            <SectionHeading id="story-heading" title={ourStory.title} />
            {ourStory.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <figure className="about-split__figure about-split__figure--logo">
            <img
              src="/logo-on-dark.png"
              alt={`${brand.name} official logo`}
              width="1024"
              height="342"
            />
          </figure>
        </div>
      </section>

      <section className="section" aria-labelledby="journey-heading">
        <div className="container">
          <SectionHeading
            id="journey-heading"
            title={journey.title}
            intro={journey.intro}
          />
          <ol className="journey-grid">
            {journey.steps.map((step, index) => (
              <li key={step.id} className="journey-card">
                <span className="journey-card__num" aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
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
              <ul className="vm-card__points">
                {visionMission.vision.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </article>
            <article className="vm-card vm-card--mission">
              <div className="vm-card__icon" aria-hidden="true">
                <Icon name="mission" />
              </div>
              <p className="vm-card__eyebrow">Mission</p>
              <h3>{visionMission.mission.title}</h3>
              <p>{visionMission.mission.text}</p>
              <ul className="vm-card__points">
                {visionMission.mission.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </article>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="leadership-heading">
        <div className="container">
          <SectionHeading
            id="leadership-heading"
            title={leadership.title}
            intro={leadership.intro}
            align="center"
          />
          <div className="founder-grid">
            {brand.leadership.map((person) => (
              <article key={person.id} className="founder-card">
                <div className="founder-card__photo">
                  <img
                    src={person.photo}
                    alt={person.photoAlt || person.name}
                    width="400"
                    height="480"
                  />
                </div>
                <div className="founder-card__body">
                  <h3>{person.name}</h3>
                  <p className="founder-card__role">{person.role}</p>
                  <p>{person.bio}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section pan-india" aria-labelledby="pan-india-heading">
        <div className="container">
          <SectionHeading
            id="pan-india-heading"
            title={panIndia.title}
            intro={panIndia.intro}
          />
          <div className="pan-india__highlights">
            {panIndia.highlights.map((item) => (
              <article key={item.id} className="pan-india__card">
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--tint" aria-labelledby="values-heading">
        <div className="container">
          <SectionHeading id="values-heading" title={coreValues.title} align="center" />
          <div className="values-grid">
            {coreValues.items.map((value) => (
              <Card key={value.id} title={value.title}>
                <p>{value.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="culture-heading">
        <div className="container prose-block prose-block--center">
          <SectionHeading id="culture-heading" title={teamCulture.title} align="center" />
          {teamCulture.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          <div className="about-bottom-cta">
            <Button to="/contact" size="lg">
              Start a conversation
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
