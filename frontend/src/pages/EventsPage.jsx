import EventsPreview from '../components/EventsPreview';
import PageHero from '../components/PageHero';
import SectionHeading from '../components/SectionHeading';
import Seo from '../components/Seo';
import { homeContent } from '../content/home';
import './EventsPage.css';

export default function EventsPage() {
  const { gallery, featuredEvents } = homeContent;

  return (
    <>
      <Seo
        title="Events & Media"
        description="Upcoming gatherings and photos from Team Royal Victory learning sessions, leadership programmes, and recognition evenings."
      />
      <PageHero
        eyebrow="Events & Media"
        title="Events & Media"
        text="Browse the gatherings calendar, then look through photos from learning sessions, leadership programmes, and recognition evenings."
      />

      <EventsPreview
        preview={false}
        content={{
          ...featuredEvents,
          intro: 'Browse upcoming and past programmes. Filter by date to find a gathering.',
        }}
      />

      <section className="section media-moments" aria-labelledby="media-moments-heading">
        <div className="container">
          <SectionHeading
            id="media-moments-heading"
            title={gallery.title}
            intro={gallery.intro}
          />
          <div className="media-moments__grid">
            {gallery.items.map((item) => (
              <figure key={item.id} className="media-moments__card">
                <img src={item.src} alt={item.alt} width="800" height="600" loading="lazy" />
                <figcaption>{item.caption}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
