import EventsPreview from '../components/EventsPreview';
import PageHero from '../components/PageHero';
import SectionHeading from '../components/SectionHeading';
import Seo from '../components/Seo';
import { homeContent } from '../content/home';
import { usePublishedEvents } from '../hooks/usePublishedEvents';
import { usePublishedGallery } from '../hooks/usePublishedGallery';
import { galleryGroups } from '../utils/galleryGroups';
import './EventsPage.css';

export default function EventsPage() {
  const { gallery, featuredEvents } = homeContent;
  const { items: publishedEvents } = usePublishedEvents();
  const { items: publishedGallery } = usePublishedGallery();
  const galleryItems = publishedGallery ?? gallery.items;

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
          items: publishedEvents,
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
          {galleryItems.length ? (
            <div className="media-moments__grid">
              {galleryGroups(galleryItems).map((group) => (
                <figure key={group.id} className="media-moments__card">
                  <div className="media-moments__strip" tabIndex={0} aria-label={`${group.caption} photos`}>
                    {group.photos.map((item) => (
                      <img key={item.id} src={item.src} alt={item.alt} width="800" height="600" loading="lazy" />
                    ))}
                  </div>
                  <figcaption>{group.caption}</figcaption>
                </figure>
              ))}
            </div>
          ) : (
            <p className="media-moments__empty">Published photos will appear here.</p>
          )}
        </div>
      </section>
    </>
  );
}
