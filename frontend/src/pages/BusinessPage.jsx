import ContentPage from './ContentPage';
import { businessContent } from '../content/business';

export default function BusinessPage() {
  return (
    <ContentPage
      content={businessContent}
      seoTitle="Business Opportunity"
      seoDescription="Explore The Royal Victory business opportunity: direct selling education, business model overview, getting started steps, and FAQs."
    />
  );
}
