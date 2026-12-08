/**
 * Simple inline SVG icons used across Home / About sections.
 * Keep stroke-based so they inherit colour from CSS.
 */
export default function Icon({ name, className = '', title }) {
  const common = {
    className: `icon ${className}`.trim(),
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: '1.8',
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': title ? undefined : true,
    role: title ? 'img' : undefined,
  };

  const paths = {
    education: (
      <>
        <path d="M3 10.5 12 5l9 5.5-9 5.5L3 10.5Z" />
        <path d="M7 13.2v4.1c0 .4 2.2 2.2 5 2.2s5-1.8 5-2.2v-4.1" />
      </>
    ),
    training: (
      <>
        <path d="M5 19V9.5L12 5l7 4.5V19" />
        <path d="M9 19v-5h6v5" />
        <path d="M12 5v4" />
      </>
    ),
    community: (
      <>
        <circle cx="9" cy="9" r="2.4" />
        <circle cx="16" cy="10" r="2.1" />
        <path d="M4.5 18c.5-2.6 2.5-4 4.5-4s4 1.4 4.5 4" />
        <path d="M13 18c.3-1.8 1.5-3 3-3 1.4 0 2.6 1 3 3" />
      </>
    ),
    growth: (
      <>
        <path d="M4 19h16" />
        <path d="M7 16V11" />
        <path d="M12 16V7" />
        <path d="M17 16V9" />
        <path d="M14 8l3-3 3 3" />
      </>
    ),
    leadership: (
      <>
        <path d="M12 3 14.2 8.2 20 9l-4 3.8.9 5.2L12 15.8 7.1 18l.9-5.2L4 9l5.8-.8L12 3Z" />
      </>
    ),
    clarity: (
      <>
        <circle cx="12" cy="12" r="7" />
        <path d="M12 8.5v4l2.5 1.5" />
      </>
    ),
    spark: (
      <>
        <path d="M12 3v3" />
        <path d="M12 18v3" />
        <path d="M3 12h3" />
        <path d="M18 12h3" />
        <path d="M12 8.2a3.8 3.8 0 1 1 0 7.6 3.8 3.8 0 0 1 0-7.6Z" />
      </>
    ),
    shield: (
      <>
        <path d="M12 3 19 6.2v5.4c0 4.1-2.8 7.4-7 8.4-4.2-1-7-4.3-7-8.4V6.2L12 3Z" />
        <path d="m9.2 12 1.9 1.9 3.7-3.8" />
      </>
    ),
    calendar: (
      <>
        <rect x="4" y="6" width="16" height="14" rx="2" />
        <path d="M8 4v4" />
        <path d="M16 4v4" />
        <path d="M4 10h16" />
      </>
    ),
    map: (
      <>
        <path d="M12 21s6-5.2 6-10a6 6 0 1 0-12 0c0 4.8 6 10 6 10Z" />
        <circle cx="12" cy="11" r="2.2" />
      </>
    ),
    vision: (
      <>
        <path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z" />
        <circle cx="12" cy="12" r="2.6" />
      </>
    ),
    mission: (
      <>
        <circle cx="12" cy="12" r="7.5" />
        <circle cx="12" cy="12" r="4.2" />
        <circle cx="12" cy="12" r="1.3" fill="currentColor" stroke="none" />
        <path d="M12 3v2.2" />
        <path d="M12 18.8V21" />
        <path d="M3 12h2.2" />
        <path d="M18.8 12H21" />
      </>
    ),
  };

  return (
    <svg {...common}>
      {title ? <title>{title}</title> : null}
      {paths[name] || paths.spark}
    </svg>
  );
}
