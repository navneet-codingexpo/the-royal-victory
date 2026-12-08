/**
 * EDITABLE BRAND CONFIG
 */

export const brand = {
  name: 'The Royal Victory',
  shortName: 'Royal Victory',
  tagline: 'Education, training, and community for direct selling leaders',
  supportingLine:
    'Practical learning pathways that help teams grow with clarity and confidence.',

  seo: {
    titleSuffix: 'The Royal Victory',
    defaultDescription:
      'The Royal Victory provides direct selling education, leadership training, and pan-India community events for ambitious teams.',
  },

  contact: {
    email: 'info@teamroyalvictory.com',
    phone: '+91-7303095509',
    whatsapp: '',
    addressLines: [],
    hours: '',
  },

  social: {
    facebook: 'https://www.facebook.com/profile.php?id=61596670977099',
    instagram: '',
    youtube: '',
    x: '',
    linkedin: '',
  },

  leadership: [
    {
      id: 'durganand-yadav',
      name: 'Durganand Yadav',
      role: 'Executive Director',
      bio: 'Guiding The Royal Victory’s education vision, leadership development focus, and pan-India community initiatives.',
      photo: '/team/durganand-yadav-photo.png',
      photoAlt: 'Portrait of Durganand Yadav, Executive Director',
    },
    {
      id: 'archana-kumari',
      name: 'Archana Kumari',
      role: 'Executive Director',
      bio: 'Leading community culture, member support, and learning experiences that help teams grow with clarity and confidence.',
      photo: '/team/archana-kumari-photo.png',
      photoAlt: 'Portrait of Archana Kumari, Executive Director',
    },
  ],
};

export function hasContactDetails() {
  const { email, phone, whatsapp, addressLines, hours } = brand.contact;
  return Boolean(
    email ||
      phone ||
      whatsapp ||
      hours ||
      (addressLines && addressLines.length > 0),
  );
}

export function hasSocialLinks() {
  return Object.values(brand.social).some(Boolean);
}
