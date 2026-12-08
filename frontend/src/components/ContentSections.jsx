import Card from './Card';
import Icon from './Icon';
import SectionHeading from './SectionHeading';
import './ContentSections.css';

/**
 * Renders editable content section objects used across sitemap pages.
 * Supported types: prose | cards | steps | faq | list | gallery | placeholders
 */
export default function ContentSections({ sections = [] }) {
  return sections.map((section, index) => {
    const tint = index % 2 === 1 ? ' section--tint' : '';
    const headingId = `${section.id}-heading`;

    return (
      <section
        key={section.id}
        id={section.id}
        className={`section${tint}`}
        aria-labelledby={headingId}
      >
        <div className="container">
          <SectionHeading
            id={headingId}
            title={section.title}
            intro={section.intro}
          />

          {section.type === 'prose' && (
            <div className="content-prose">
              {section.paragraphs?.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          )}

          {section.type === 'cards' && (
            <div className={`content-grid content-grid--${section.columns || 3}`}>
              {section.items?.map((item) => (
                <Card
                  key={item.id}
                  title={item.title}
                  tag={item.tag}
                  meta={item.meta}
                  icon={item.icon ? <Icon name={item.icon} /> : undefined}
                >
                  <p>{item.description || item.text}</p>
                </Card>
              ))}
            </div>
          )}

          {section.type === 'steps' && (
            <ol className="content-steps">
              {section.items?.map((item, stepIndex) => (
                <li key={item.id} className="content-step">
                  <span className="content-step__num" aria-hidden="true">
                    {String(stepIndex + 1).padStart(2, '0')}
                  </span>
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                  </div>
                </li>
              ))}
            </ol>
          )}

          {section.type === 'faq' && (
            <div className="content-faq">
              {section.items?.map((item) => (
                <details key={item.id} className="content-faq__item">
                  <summary>{item.question}</summary>
                  <p>{item.answer}</p>
                </details>
              ))}
            </div>
          )}

          {section.type === 'list' && (
            <ul className="content-list">
              {section.items?.map((item) => (
                <li key={item.id}>
                  <strong>{item.title}</strong>
                  <span>{item.description}</span>
                </li>
              ))}
            </ul>
          )}

          {section.type === 'gallery' && (
            <div className="content-gallery">
              {section.items?.map((item) => (
                <figure key={item.id} className="content-gallery__item">
                  {item.image ? (
                    <img src={item.image} alt={item.alt || item.title} />
                  ) : (
                    <div className="content-gallery__placeholder" role="img" aria-label={item.alt || 'Media placeholder'}>
                      <Icon name={item.icon || 'spark'} />
                      <span>{item.placeholderLabel || 'Media placeholder'}</span>
                    </div>
                  )}
                  <figcaption>
                    <strong>{item.title}</strong>
                    {item.caption && <span>{item.caption}</span>}
                  </figcaption>
                </figure>
              ))}
            </div>
          )}

          {section.note && <p className="content-note">{section.note}</p>}
        </div>
      </section>
    );
  });
}
