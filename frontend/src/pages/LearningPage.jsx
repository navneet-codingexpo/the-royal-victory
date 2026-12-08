import ContentPage from './ContentPage';
import { learningContent } from '../content/learning';

export default function LearningPage() {
  return (
    <ContentPage
      content={learningContent}
      seoTitle="Learning & Development"
      seoDescription="Learning Academy pathways at The Royal Victory — principles, formulas, leadership training, and video library."
    />
  );
}
