import { brand } from '../content/brand';
import './SocialLinks.css';

const NETWORKS = [
  { key: 'facebook', label: 'Facebook' },
  { key: 'instagram', label: 'Instagram' },
  { key: 'youtube', label: 'YouTube' },
];

function SocialIcon({ name }) {
  const common = {
    viewBox: '0 0 24 24',
    'aria-hidden': true,
    focusable: 'false',
  };

  switch (name) {
    case 'facebook':
      return (
        <svg {...common}>
          <path
            fill="currentColor"
            d="M14 8.2h2.1V5h-2.1C11.8 5 10 6.8 10 9.1V11H8v3.2h2V19h3.2v-4.8h2.2l.6-3.2h-2.8V9.2c0-.6.4-1 1-1Z"
          />
        </svg>
      );
    case 'instagram':
      return (
        <svg {...common} fill="none" stroke="currentColor" strokeWidth="1.7">
          <rect x="4" y="4" width="16" height="16" rx="4.5" />
          <circle cx="12" cy="12" r="3.6" />
          <circle cx="16.8" cy="7.2" r="0.9" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'youtube':
      return (
        <svg {...common}>
          <path
            fill="currentColor"
            d="M21.6 8.2a2.7 2.7 0 0 0-1.9-1.9C17.9 6 12 6 12 6s-5.9 0-7.7.3A2.7 2.7 0 0 0 2.4 8.2 28 28 0 0 0 2 12a28 28 0 0 0 .4 3.8 2.7 2.7 0 0 0 1.9 1.9C6.1 18 12 18 12 18s5.9 0 7.7-.3a2.7 2.7 0 0 0 1.9-1.9A28 28 0 0 0 22 12a28 28 0 0 0-.4-3.8ZM10.2 14.8V9.2L15.2 12l-5 2.8Z"
          />
        </svg>
      );
    default:
      return null;
  }
}

export default function SocialLinks({ className = '' }) {
  return (
    <ul className={`social-links ${className}`.trim()} aria-label="Social media">
      {NETWORKS.map(({ key, label }) => {
        const url = brand.social[key];
        const content = (
          <>
            <SocialIcon name={key} />
            <span className="visually-hidden">{label}</span>
          </>
        );

        return (
          <li key={key}>
            {url ? (
              <a
                className="social-links__item"
                href={url}
                target="_blank"
                rel="noreferrer"
                aria-label={`${label} (opens in a new tab)`}
              >
                {content}
              </a>
            ) : (
              <span
                className="social-links__item social-links__item--disabled"
                title={`${label} link coming soon`}
                aria-label={`${label} link coming soon`}
              >
                {content}
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
