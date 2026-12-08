import ContentSections from '../components/ContentSections';
import PageHero from '../components/PageHero';
import Seo from '../components/Seo';

/**
 * Shared template for sitemap content pages driven by editable content objects.
 */
export default function ContentPage({ content, seoTitle, seoDescription }) {
  const { pageIntro, sections } = content;

  return (
    <>
      <Seo title={seoTitle || pageIntro.title} description={seoDescription} />
      <PageHero
        eyebrow={pageIntro.eyebrow}
        title={pageIntro.title}
        text={pageIntro.text}
      />
      <ContentSections sections={sections} />
    </>
  );
}
