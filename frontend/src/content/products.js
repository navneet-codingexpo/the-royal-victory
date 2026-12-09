/**
 * EDITABLE — Products & Wellness page
 * PLACEHOLDER: replace with real catalogue, categories, and usage guidelines.
 */

export const productsContent = {
  pageIntro: {
    eyebrow: 'Products & Wellness',
    title: 'Products & Wellness',
    text: 'Learn how we organise product knowledge and wellness education. Catalogue details appear here once they are approved for publication.',
  },

  /**
   * Category submenu / mega-menu.
   * Links from Asclepius Wellness product catalogue (external).
   */
  categoryMenu: {
    title: 'Product categories',
    columns: [
      [
        {
          id: 'wellness',
          label: 'Wellness',
          href: 'https://www.asclepiuswellness.com/product/wellness/',
        },
        {
          id: 'sniss-cosmetic',
          label: 'Sniss Cosmetic',
          href: 'https://www.asclepiuswellness.com/product/sniss-cosmetic/',
        },
        {
          id: 'others',
          label: 'Others',
          href: 'https://www.asclepiuswellness.com/product/others/',
        },
        {
          id: 'veterinary',
          label: 'Veterinary',
          href: 'https://www.asclepiuswellness.com/product/veterinary-/',
        },
      ],
      [
        {
          id: 'wellroot',
          label: 'WellRoot',
          href: 'https://www.asclepiuswellness.com/product/wellroot/',
        },
        {
          id: 'sniss-herbal',
          label: 'Sniss Herbal',
          href: 'https://www.asclepiuswellness.com/product/sniss-herbal/',
        },
        {
          id: 'food',
          label: 'Food',
          href: 'https://www.asclepiuswellness.com/product/food/',
        },
        {
          id: 'sniss-elite',
          label: 'Sniss Elite',
          href: 'https://www.asclepiuswellness.com/product/sniss-elite/',
        },
      ],
      [
        {
          id: 'agriculture',
          label: 'Agriculture',
          href: 'https://www.asclepiuswellness.com/product/agriculture/',
        },
        {
          id: 'baby-care',
          label: 'Baby Care',
          href: 'https://www.asclepiuswellness.com/product/baby-care/',
        },
        {
          id: 'home-care',
          label: 'Home Care',
          href: 'https://www.asclepiuswellness.com/product/home-care/',
        },
        {
          id: 'oral-care',
          label: 'Oral Care',
          href: 'https://www.asclepiuswellness.com/product/oral-care/',
        },
      ],
      [
        {
          id: 'jeeveda',
          label: 'Jeeveda',
          href: 'https://www.asclepiuswellness.com/product/jeeveda/',
        },
        {
          id: 'sniss-fragrances',
          label: 'Sniss Fragrances',
          href: 'https://www.asclepiuswellness.com/product/sniss-fragrances/',
        },
        {
          id: 'apparels',
          label: 'Apparels',
          href: 'https://www.asclepiuswellness.com/product/apparels/',
        },
      ],
    ],
  },

  sections: [
    {
      id: 'product-catalogue',
      type: 'cards',
      title: 'Product Catalogue',
      intro: 'Featured catalogue entries. Replace placeholders with approved products and images.',
      columns: 3,
      items: [
        {
          id: 'cat-1',
          icon: 'spark',
          title: 'Catalogue item placeholder',
          tag: 'Placeholder',
          description: 'Product name, short benefit summary, and image will appear here once confirmed.',
        },
        {
          id: 'cat-2',
          icon: 'spark',
          title: 'Catalogue item placeholder',
          tag: 'Placeholder',
          description: 'Add SKU/category references only after official product lists are provided.',
        },
        {
          id: 'cat-3',
          icon: 'spark',
          title: 'Catalogue item placeholder',
          tag: 'Placeholder',
          description: 'Do not invent claims, ingredients, or medical outcomes.',
        },
      ],
      note: 'PLACEHOLDER: connect to a product CMS or static JSON in a later phase if needed.',
    },
    {
      id: 'product-categories',
      type: 'list',
      title: 'Product Categories',
      intro: 'High-level category map for browsing and training.',
      items: [
        {
          id: 'pc-1',
          title: 'Category placeholder A',
          description: 'Short description of this category will be added when confirmed.',
        },
        {
          id: 'pc-2',
          title: 'Category placeholder B',
          description: 'Short description of this category will be added when confirmed.',
        },
        {
          id: 'pc-3',
          title: 'Category placeholder C',
          description: 'Short description of this category will be added when confirmed.',
        },
      ],
    },
    {
      id: 'product-knowledge',
      type: 'prose',
      title: 'Product Knowledge',
      intro: 'How team members are expected to learn and talk about products.',
      paragraphs: [
        'Strong product knowledge protects customers and builds trust. We encourage careful reading of official materials before recommending anything.',
        'Training focuses on features, appropriate use cases, and honest communication—never pressure or unsupported claims.',
        // PLACEHOLDER
        'Detailed knowledge modules will be linked here from Learning & Development and Resources once ready.',
      ],
    },
    {
      id: 'wellness-education',
      type: 'cards',
      title: 'Wellness Education',
      intro: 'Educational themes that support a balanced, informed approach to wellness conversations.',
      columns: 3,
      items: [
        {
          id: 'we-1',
          icon: 'education',
          title: 'Awareness',
          description: 'Help people understand lifestyle habits and product context without medical advice.',
        },
        {
          id: 'we-2',
          icon: 'clarity',
          title: 'Clarity',
          description: 'Use simple language and approved materials so customers can make informed choices.',
        },
        {
          id: 'we-3',
          icon: 'shield',
          title: 'Responsibility',
          description: 'Respect boundaries: wellness education is not a substitute for professional healthcare.',
        },
      ],
    },
    {
      id: 'usage-guidelines',
      type: 'list',
      title: 'Usage Guidelines',
      intro: 'General guidance. Replace with official product-usage rules before launch.',
      items: [
        {
          id: 'ug-1',
          title: 'Follow official instructions',
          description: 'Always refer to packaging and approved documentation for usage directions.',
        },
        {
          id: 'ug-2',
          title: 'Avoid unsupported claims',
          description: 'Do not invent results, medical outcomes, or guarantees in conversations or content.',
        },
        {
          id: 'ug-3',
          title: 'Escalate questions',
          description: 'When unsure, pause and ask a mentor or support contact before advising a customer.',
        },
      ],
      note: 'PLACEHOLDER: insert company-approved usage and compliance guidelines.',
    },
  ],
};
