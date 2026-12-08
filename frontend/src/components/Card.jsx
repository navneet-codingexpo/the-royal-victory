import './Card.css';

/**
 * Card is reserved for interactive / scannable content blocks
 * (benefits, pathways, updates) — not decorative wrapping.
 */
export default function Card({
  title,
  children,
  meta,
  tag,
  icon,
  className = '',
  as: Tag = 'article',
}) {
  return (
    <Tag className={`card ${className}`.trim()}>
      {icon && <div className="card__icon">{icon}</div>}
      {(tag || meta) && (
        <div className="card__meta-row">
          {tag && <span className="card__tag">{tag}</span>}
          {meta && <span className="card__meta">{meta}</span>}
        </div>
      )}
      {title && <h3 className="card__title">{title}</h3>}
      <div className="card__body">{children}</div>
    </Tag>
  );
}
