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
    email: 'teamroyalvictory@gmail.com',
    phone: '+91-7303095509',
    whatsapp: '',
    addressLabel: 'Corporate Office',
    addressCompany: 'Asclepius Wellness Private Limited',
    addressLines: [
      'Plot No. 18, Pocket-8, Block-C,',
      'Near Shriram Finance, Sector-17,',
      'Dwarka, New Delhi - 110075',
    ],
    hours: '',
  },

  social: {
    facebook: 'https://www.facebook.com/profile.php?id=61596670977099',
    instagram: 'https://www.instagram.com/teamroyalvictory',
    youtube: 'https://www.youtube.com/@TeamRoyalVictoryDreamRiders',
    x: '',
    linkedin: '',
  },

  awpl: {
    login: 'https://www.asclepiuswellness.com/login.aspx',
    registration: 'https://www.asclepiuswellness.com/userpanel/applicantT.aspx',
  },

  leadership: [
    {
      id: 'pranav-kumar-pandey',
      name: 'Mr. Pranav Kumar Pandey',
      role: 'AWPL Crown Diamond',
      bio: '',
      photo: '/team/pranav-kumar-pandey.jpg',
      photoAlt: 'Portrait of Mr. Pranav Kumar Pandey, AWPL Crown Diamond',
      photoPosition: 'center 12%',
    },
    {
      id: 'hira-kumar',
      name: 'Mr. Hira Kumar',
      role: 'AWPL Blue Diamond',
      bio: '',
      photo: '/team/hira-kumar.jpg',
      photoAlt: 'Portrait of Mr. Hira Kumar, AWPL Blue Diamond',
      photoPosition: 'center 14%',
    },
    {
      id: 'basant-sharma',
      name: 'Mr. Basant Sharma',
      role: 'AWPL Ruby Star',
      bio: '',
      photo: '/team/basant-sharma.jpg',
      photoAlt: 'Portrait of Mr. Basant Sharma, AWPL Ruby Star',
      photoPosition: 'center 10%',
    },
    {
      id: 'durganand-yadav',
      name: 'Mr. Durganand Yadav',
      role: 'Entrepreneur & Business Coach',
      bio: '',
      photo: '/team/durganand-yadav-leader.jpg',
      photoAlt: 'Portrait of Mr. Durganand Yadav, Entrepreneur and Business Coach',
      photoPosition: 'center 18%',
    },
    {
      id: 'archana-kumari',
      name: 'Mrs. Archana Kumari',
      role: 'AWPL Entrepreneur',
      bio: '',
      photo: '/team/archana-kumari-leader.jpg',
      photoAlt: 'Portrait of Mrs. Archana Kumari, AWPL Entrepreneur',
      photoPosition: 'center 16%',
    },
  ],
};

export function hasContactDetails() {
  const { email, phone, whatsapp, addressLines, hours, addressCompany } =
    brand.contact;
  return Boolean(
    email ||
      phone ||
      whatsapp ||
      hours ||
      addressCompany ||
      (addressLines && addressLines.length > 0),
  );
}

export function hasSocialLinks() {
  return Object.values(brand.social).some(Boolean);
}
