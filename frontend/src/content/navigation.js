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
  { label: 'Blogs', path: '/blogs' },
  { label: 'Contact Us', path: '/contact' },
];

/** Links shown inline in the desktop header */
export const primaryNav = [
  { label: 'Home', path: '/' },
  { label: 'About', path: '/about' },
  { label: 'Business Opportunity', path: '/business-opportunity' },
  { label: 'Products', path: '/products-wellness' },
  { label: 'Learning', path: '/learning-development' },
  { label: 'Success & Recognition', path: '/success-recognition' },
  { label: 'Events & Media', path: '/events-media' },
  { label: 'Blogs', path: '/blogs' },
  { label: 'Contact Us', path: '/contact' },
];

/** Links grouped under the desktop "More" menu */
export const moreNav = [
  { label: 'Success & Recognition', path: '/success-recognition' },
  { label: 'Events & Media', path: '/events-media' },
  { label: 'Blogs', path: '/blogs' },
];

export const contactNav = { label: 'Contact Us', path: '/contact' };

export const joinNav = { label: 'Join our team', path: '/join-our-team' };

/** @deprecated use mainNav */
export const phase1Nav = mainNav;

export const plannedSitemap = mainNav.map((item) => ({
  ...item,
  status: 'live',
}));
