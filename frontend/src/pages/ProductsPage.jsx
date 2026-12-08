import ContentPage from './ContentPage';
import { productsContent } from '../content/products';

export default function ProductsPage() {
  return (
    <ContentPage
      content={productsContent}
      seoTitle="Products & Wellness"
      seoDescription="Products & wellness education from The Royal Victory — catalogue overview, categories, product knowledge, and usage guidelines."
    />
  );
}
