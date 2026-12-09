/**
 * SAMPLE BRAND CONFIG
 * --------------------
 * Copy this file to `frontend/src/content/brand.js` (or edit that file directly)
 * and replace every PLACEHOLDER value with your real company information.
 *
 * Do not commit secrets. Contact details are optional — leave empty strings
 * to hide contact blocks on the Contact page until you are ready.
 */

export const brand = {
  // === Core identity ===
  name: 'The Royal Victory', // PLACEHOLDER: confirm exact legal / public brand name
  shortName: 'Royal Victory',
  tagline: 'Education, training, and community for direct selling leaders', // PLACEHOLDER: confirm tagline
  // Optional secondary line used in hero / footer
  supportingLine:
    'Practical learning pathways that help teams grow with clarity and confidence.',

  // === SEO defaults ===
  seo: {
    titleSuffix: 'The Royal Victory',
    defaultDescription:
      'The Royal Victory provides direct selling education, leadership training, and community development for ambitious teams.',
  },

  // === Contact (leave empty to hide on the site) ===
  contact: {
    email: 'teamroyalvictory@gmail.com',
    phone: '+91-7303095509',
    whatsapp: '', // PLACEHOLDER: digits only or full URL
    addressLines: [
      // PLACEHOLDER: add address lines when ready
    ],
    hours: '', // PLACEHOLDER: e.g. Mon–Sat, 10:00 AM – 6:00 PM IST
  },

  // === Social ===
  // Icons always show in the footer. Empty URLs stay non-clickable.
  social: {
    facebook: 'https://www.facebook.com/profile.php?id=61596670977099',
    instagram: '', // PLACEHOLDER
    youtube: '', // PLACEHOLDER
    x: '', // PLACEHOLDER
    linkedin: '', // PLACEHOLDER
  },

  // === Leadership (do not invent credentials) ===
  leadership: [
    {
      id: 'leader-1',
      // PLACEHOLDER: replace with real name when approved
      name: 'Leadership name to be confirmed',
      role: 'Founder / Mentor — role to be confirmed',
      bio: 'A short leadership bio will appear here once company details are provided.',
      // Set to a public image path when available, e.g. '/team/leader-1.jpg'
      // The circular brand emblem is available at /brand-emblem.jpg for design reference only.
      photo: '',
      photoAlt: '',
    },
  ],
};
