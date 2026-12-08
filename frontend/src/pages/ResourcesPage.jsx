import ContentPage from './ContentPage';
import { resourcesContent } from '../content/resources';

export default function ResourcesPage() {
  return (
    <ContentPage
      content={resourcesContent}
      seoTitle="Resources"
      seoDescription="Business presentations, digital brochures, training materials, tools, and downloads from The Royal Victory."
    />
  );
}
