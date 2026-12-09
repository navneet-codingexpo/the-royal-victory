import PageHero from '../components/PageHero';
import Seo from '../components/Seo';
import { businessContent } from '../content/business';
import './BusinessPage.css';

export default function BusinessPage() {
  const { pageIntro, platformIntro, whyExplore, whoCanExplore } =
    businessContent;

  return (
    <>
      <Seo
        title="Business Opportunity"
        description="Explore entrepreneurship with Asclepius Wellness (AWPL) through Team Royal Victory Dream Riders—training, mentorship, and leadership development."
      />

      <PageHero
        eyebrow={pageIntro.eyebrow}
        title={pageIntro.title}
        text={pageIntro.text}
      />

      <section
        className="section biz-platform"
        id={platformIntro.id}
        aria-labelledby="biz-platform-heading"
      >
        <div className="container biz-platform__shell">
          <div className="biz-platform__copy">
            <p className="biz-platform__eyebrow">{platformIntro.eyebrow}</p>
            <p className="biz-platform__kicker">{platformIntro.kicker}</p>
            <h2 id="biz-platform-heading" className="biz-platform__lead">
              {platformIntro.lead}
            </h2>

            <div className="biz-platform__body">
              <p>
                Discover the direct selling business ecosystem of{' '}
                <strong>Asclepius Wellness Private Limited (AWPL)</strong>
                —a platform to explore entrepreneurship through product
                awareness, product promotion, customer relationships and
                business development.
              </p>
              <p>
                At <strong>Team Royal Victory Dream Riders</strong>, we go
                beyond introducing an opportunity. We focus on developing
                people through structured training, strategic business
                planning, personalised mentorship and leadership development.
              </p>
              <p>{platformIntro.paragraphs[2]}</p>
            </div>

            <p className="biz-platform__closing">{platformIntro.closing}</p>

            <ul className="biz-platform__highlights">
              {platformIntro.highlights.map((item) => (
                <li key={item.id}>{item.label}</li>
              ))}
            </ul>
          </div>

          <figure className="biz-platform__media">
            <img
              src={platformIntro.image.src}
              alt={platformIntro.image.alt}
              width="960"
              height="1200"
            />
            <figcaption className="biz-platform__caption">
              Asclepius Wellness · Team Royal Victory
            </figcaption>
          </figure>
        </div>
      </section>

      <section
        className="section biz-why"
        id={whyExplore.id}
        aria-labelledby="biz-why-heading"
      >
        <div className="container">
          <header className="biz-why__header">
            <p className="biz-why__eyebrow">Opportunity map</p>
            <h2 id="biz-why-heading" className="biz-why__title">
              {whyExplore.title}
            </h2>
            <p className="biz-why__intro">{whyExplore.intro}</p>
            <span className="biz-why__rule" aria-hidden="true" />
          </header>

          <ol className="biz-why__grid">
            {whyExplore.items.map((item, index) => (
              <li key={item.id} className="biz-why__card">
                <span className="biz-why__num" aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section
        className="section biz-who"
        id={whoCanExplore.id}
        aria-labelledby="biz-who-heading"
      >
        <div className="container">
          <header className="biz-who__header">
            <p className="biz-who__eyebrow">Open to many paths</p>
            <h2 id="biz-who-heading" className="biz-who__title">
              {whoCanExplore.title}
            </h2>
            <p className="biz-who__headline">{whoCanExplore.headline}</p>
            <p className="biz-who__intro">{whoCanExplore.intro}</p>
            <span className="biz-who__rule" aria-hidden="true" />
          </header>

          <div className="biz-who__grid">
            {whoCanExplore.groups.map((group) => (
              <article key={group.id} className="biz-who__card">
                <h3>{group.title}</h3>
                <ul>
                  {group.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

    </>
  );
}
