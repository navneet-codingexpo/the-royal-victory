import { Link } from 'react-router-dom';
import { brand } from '../content/brand';
import './Logo.css';

/**
 * Official brand logo.
 * Use tone="on-dark" in the footer for the white/gold logo asset.
 */
export default function Logo({
  variant = 'full',
  tone = 'on-light',
  to = '/',
}) {
  // Same official wordmark for light and dark surfaces (footer uses a light plate).
  const src = '/logo.png?v=clear';

  const content = (
    <span className={`logo logo--${tone} logo--${variant}`}>
      <img
        className="logo-image"
        src={src}
        alt={brand.name}
        width="1600"
        height="533"
      />
    </span>
  );

  if (!to) return content;

  return (
    <Link to={to} className="logo-link" aria-label={`${brand.name} home`}>
      {content}
    </Link>
  );
}
