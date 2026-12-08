/**
 * EDITABLE — Success & Recognition page
 * PLACEHOLDER: do not invent achievements, ranks, awards, or testimonials.
 */

export const successContent = {
  pageIntro: {
    eyebrow: 'Success & Recognition',
    title: 'Success & Recognition',
    text: 'We celebrate growth, ranks, and team milestones with care. Stories and awards appear here only after they are approved for publication.',
  },
  sections: [
    {
      id: 'team-achievements',
      type: 'cards',
      title: 'Team Achievements',
      intro: 'Highlight moments from the community. Replace placeholders with verified achievements.',
      columns: 3,
      items: [
        {
          id: 'ta-1',
          icon: 'leadership',
          title: 'Achievement placeholder',
          tag: 'Pending',
          description: 'Team milestone title, date, and short summary will appear once confirmed.',
        },
        {
          id: 'ta-2',
          icon: 'growth',
          title: 'Achievement placeholder',
          tag: 'Pending',
          description: 'Do not invent numbers, team sizes, or income-related claims.',
        },
        {
          id: 'ta-3',
          icon: 'community',
          title: 'Achievement placeholder',
          tag: 'Pending',
          description: 'Add photos only with permission from the people featured.',
        },
      ],
    },
    {
      id: 'rank-recognition',
      type: 'list',
      title: 'Rank Recognition',
      intro: 'Rank names and criteria should match the official plan.',
      items: [
        {
          id: 'rr-1',
          title: 'Rank level placeholder',
          description: 'Recognition criteria and celebration notes to be confirmed.',
        },
        {
          id: 'rr-2',
          title: 'Rank level placeholder',
          description: 'Recognition criteria and celebration notes to be confirmed.',
        },
        {
          id: 'rr-3',
          title: 'Rank level placeholder',
          description: 'Recognition criteria and celebration notes to be confirmed.',
        },
      ],
      note: 'PLACEHOLDER: publish official rank names only.',
    },
    {
      id: 'awards-and-recognition',
      type: 'cards',
      title: 'Awards and Recognition',
      intro: 'Award categories used to honour consistent contribution and leadership.',
      columns: 2,
      items: [
        {
          id: 'ar-1',
          icon: 'leadership',
          title: 'Award category placeholder',
          description: 'Description of what this award recognises will be added when approved.',
        },
        {
          id: 'ar-2',
          icon: 'spark',
          title: 'Award category placeholder',
          description: 'Description of what this award recognises will be added when approved.',
        },
      ],
    },
    {
      id: 'success-stories',
      type: 'cards',
      title: 'Success Stories',
      intro: 'Real stories only—with consent. Neutral placeholders until interviews are ready.',
      columns: 2,
      items: [
        {
          id: 'ss-1',
          icon: 'community',
          title: 'Story placeholder',
          description:
            'A short, approved story will appear here. Avoid invented testimonials or unverified results.',
        },
        {
          id: 'ss-2',
          icon: 'community',
          title: 'Story placeholder',
          description:
            'Include name, role context, and lesson learned only after written approval.',
        },
      ],
    },
    {
      id: 'rewards-celebrations',
      type: 'prose',
      title: 'Rewards & Celebrations',
      intro: 'How the community marks progress together.',
      paragraphs: [
        'Recognition is meant to encourage learning, service, and teamwork—not pressure. Celebrations should remain respectful and inclusive.',
        // PLACEHOLDER
        'Details about reward programmes, celebration events, and eligibility rules will be listed here once officially confirmed.',
      ],
    },
  ],
};
