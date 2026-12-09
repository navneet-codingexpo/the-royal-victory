/**
 * Full public navigation.
 * Desktop header shows primary links + a "More" menu for secondary pages,
 * with Contact as a dedicated CTA.
 */

export const mainNav = [
  { label: 'Home', path: '/' },
  { label: 'About Us', path: '/about' },
  { label: 'Business Opportunity', path: '/business-opportunity' },
  { label: 'Products & Wellness', path: '/products-wellness' },
  { label: 'Learning & Development', path: '/learning-development' },
  { label: 'Success & Recognition', path: '/success-recognition' },
  { label: 'Events & Media', path: '/events-media' },
  { label: 'Resources', path: '/resources' },
  { label: 'Contact Us', path: '/contact' },
];

/** Links shown inline in the desktop header */
export const primaryNav = [
  { label: 'Home', path: '/' },
  { label: 'About', path: '/about' },
  { label: 'Business Opportunity', path: '/business-opportunity' },
  { label: 'Products', path: '/products-wellness' },
  { label: 'Learning', path: '/learning-development' },
];

/** Links grouped under the desktop "More" menu */
export const moreNav = [
  { label: 'Success & Recognition', path: '/success-recognition' },
  { label: 'Events & Media', path: '/events-media' },
  { label: 'Resources', path: '/resources' },
];

export const contactNav = { label: 'Contact', path: '/contact' };

/** @deprecated use mainNav */
export const phase1Nav = mainNav;

export const plannedSitemap = mainNav.map((item) => ({
  ...item,
  status: 'live',
}));
