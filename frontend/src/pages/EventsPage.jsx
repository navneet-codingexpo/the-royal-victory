import ContentPage from './ContentPage';
import { eventsContent } from '../content/events';

export default function EventsPage() {
  return (
    <ContentPage
      content={eventsContent}
      seoTitle="Events & Media"
      seoDescription="Upcoming events, webinars, seminars, training calendar, and media galleries from The Royal Victory."
    />
  );
}
