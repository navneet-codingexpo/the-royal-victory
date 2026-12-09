import ContentSections from '../components/ContentSections';
import PageHero from '../components/PageHero';
import Seo from '../components/Seo';
import { productsContent } from '../content/products';
import './ProductsPage.css';

function CategoryItem({ item }) {
  const label = item.label;

  if (item.href) {
    return (
      <a
        className="products-submenu__link"
        href={item.href}
        target="_blank"
        rel="noreferrer"
      >
        {label}
      </a>
    );
  }

  return (
    <span className="products-submenu__item" aria-disabled="true">
      {label}
    </span>
  );
}

export default function ProductsPage() {
  const { pageIntro, categoryMenu, sections } = productsContent;

  return (
    <>
      <Seo
        title="Products & Wellness"
        description="Products & wellness education from The Royal Victory — catalogue overview, categories, product knowledge, and usage guidelines."
      />

      <PageHero
        eyebrow={pageIntro.eyebrow}
        title={pageIntro.title}
        text={pageIntro.text}
      />

      <section
        className="products-submenu"
        aria-label={categoryMenu.title}
      >
        <div className="container">
          <div className="products-submenu__panel">
            <p className="products-submenu__eyebrow">{categoryMenu.title}</p>
            <div className="products-submenu__grid">
              {categoryMenu.columns.map((column, columnIndex) => (
                <ul
                  key={`col-${columnIndex}`}
                  className="products-submenu__column"
                >
                  {column.map((item) => (
                    <li key={item.id}>
                      <CategoryItem item={item} />
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
        </div>
      </section>

      <ContentSections sections={sections} />
    </>
  );
}
