/**
 * EDITABLE — Business Opportunity page
 * PLACEHOLDER: replace with approved opportunity copy, income plan details, and FAQs.
 * Do not invent earnings claims.
 */

export const businessContent = {
  pageIntro: {
    eyebrow: 'Business Opportunity',
    title: 'Business Opportunity',
    text: 'Explore how The Royal Victory introduces direct selling education, a clear business model, and practical first steps—without exaggerated promises.',
  },
  sections: [
    {
      id: 'understanding-direct-selling',
      type: 'prose',
      title: 'Understanding Direct Selling',
      intro: 'A plain-language overview of the industry and how people typically participate.',
      paragraphs: [
        'Direct selling is a way of introducing products and services through personal recommendation, demonstration, and relationship-based conversations rather than traditional retail shelves alone.',
        'At The Royal Victory, we emphasise education first: understanding ethics, customer care, and long-term team habits before rushing into activity.',
        // PLACEHOLDER
        'Additional market context and company-specific framing will be published here once approved.',
      ],
    },
    {
      id: 'business-model',
      type: 'cards',
      title: 'Business Model',
      intro: 'High-level building blocks of how the opportunity is structured.',
      columns: 3,
      items: [
        {
          id: 'bm-learn',
          icon: 'education',
          title: 'Learn',
          description: 'Build product and industry understanding through guided learning.',
        },
        {
          id: 'bm-share',
          icon: 'community',
          title: 'Share',
          description: 'Introduce products and the opportunity through honest conversations.',
        },
        {
          id: 'bm-lead',
          icon: 'leadership',
          title: 'Lead',
          description: 'Support others with coaching habits, clarity, and consistent follow-through.',
        },
      ],
      note: 'PLACEHOLDER: replace with the organisation’s officially approved business-model wording.',
    },
    {
      id: 'how-it-works',
      type: 'steps',
      title: 'How It Works',
      intro: 'A simple sequence many new members follow when getting oriented.',
      items: [
        {
          id: 'hiw-1',
          title: 'Start with clarity',
          description: 'Learn the basics, ask questions, and understand expectations before you begin.',
        },
        {
          id: 'hiw-2',
          title: 'Build product confidence',
          description: 'Study categories, usage guidance, and customer care so conversations stay helpful.',
        },
        {
          id: 'hiw-3',
          title: 'Practise conversations',
          description: 'Use training sessions to improve listening, presenting, and follow-up habits.',
        },
        {
          id: 'hiw-4',
          title: 'Grow with community',
          description: 'Stay connected to team learning, recognition, and shared accountability.',
        },
      ],
    },
    {
      id: 'getting-started',
      type: 'list',
      title: 'Getting Started',
      intro: 'Suggested first actions for people who want an introduction.',
      items: [
        {
          id: 'gs-1',
          title: 'Request an introduction',
          description: 'Use the Contact page to tell us what you would like to understand first.',
        },
        {
          id: 'gs-2',
          title: 'Attend a learning session',
          description: 'Join an orientation or training conversation when dates are published.',
        },
        {
          id: 'gs-3',
          title: 'Review learning materials',
          description: 'Explore Resources and Learning & Development once materials are released.',
        },
      ],
    },
    {
      id: 'income-plan',
      type: 'prose',
      title: 'Income Plan',
      intro: 'Compensation details should only appear after official approval.',
      paragraphs: [
        'Income in direct selling depends on personal effort, customer service, team development, and company policies. Results vary and are never guaranteed.',
        // PLACEHOLDER — do not invent figures
        'Official income-plan details, rank charts, and example scenarios will be published here once the organisation provides approved documents.',
      ],
      note: 'PLACEHOLDER: add approved compensation plan summary and link to official PDF when available.',
    },
    {
      id: 'faqs',
      type: 'faq',
      title: 'FAQs',
      intro: 'Common questions. Answers should be reviewed before launch.',
      items: [
        {
          id: 'faq-1',
          question: 'Do I need prior experience?',
          answer:
            'No. Many people begin as learners. Training and community support are designed to help you build skills step by step.',
        },
        {
          id: 'faq-2',
          question: 'Is income guaranteed?',
          answer:
            'No. Outcomes depend on effort, consistency, product knowledge, and leadership habits. We avoid exaggerated claims.',
        },
        {
          id: 'faq-3',
          question: 'How do I get started?',
          answer:
            'Use Contact Us to request an introduction. A team member can guide you through the next learning step.',
        },
        {
          id: 'faq-4',
          question: 'Where can I learn more about products?',
          answer:
            'Visit Products & Wellness for category overviews. Detailed catalogues will be added when approved.',
        },
      ],
    },
  ],
};
