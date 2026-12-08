/**
 * EDITABLE — Learning & Development page
 * PLACEHOLDER: confirm framework names/content (10S, Four Golden Pillars, 5P) with leadership.
 */

export const learningContent = {
  pageIntro: {
    eyebrow: 'Learning & Development',
    title: 'Learning & Development',
    text: 'A structured academy for principles, leadership habits, and practical formulas. Framework details below are placeholders until officially confirmed.',
  },
  sections: [
    {
      id: 'learning-academy',
      type: 'prose',
      title: 'Learning Academy',
      intro: 'How learning is organised at The Royal Victory.',
      paragraphs: [
        'The Learning Academy brings together foundational principles, practice sessions, leadership training, and media resources so members can grow with clarity.',
        'Content is designed to be progressive: start with basics, then deepen into formulas, leadership skills, and team coaching habits.',
        // PLACEHOLDER
        'Curriculum maps, session durations, and enrolment steps will be published here once confirmed.',
      ],
    },
    {
      id: 'basic-principles',
      type: 'cards',
      title: 'Basic Principles',
      intro: 'Core habits every learner is encouraged to practise.',
      columns: 3,
      items: [
        {
          id: 'bp-1',
          icon: 'shield',
          title: 'Integrity first',
          description: 'Communicate honestly and avoid promises that cannot be kept.',
        },
        {
          id: 'bp-2',
          icon: 'education',
          title: 'Learn before you lead',
          description: 'Build understanding through study, questions, and supervised practice.',
        },
        {
          id: 'bp-3',
          icon: 'community',
          title: 'Serve people',
          description: 'Focus on helpful conversations and long-term relationships.',
        },
      ],
    },
    {
      id: '10s-formula',
      type: 'list',
      title: '10S Formula',
      intro: 'PLACEHOLDER framework title retained from planned sitemap — confirm final naming and points.',
      items: Array.from({ length: 10 }, (_, index) => ({
        id: `s-${index + 1}`,
        title: `S${index + 1} — Point title to be confirmed`,
        description:
          'Short explanation for this step will be added once the official 10S Formula content is provided.',
      })),
      note: 'PLACEHOLDER: replace all ten points with approved formula content.',
    },
    {
      id: 'four-golden-pillars',
      type: 'cards',
      title: 'Four Golden Pillars',
      intro: 'PLACEHOLDER pillars — replace titles and copy with approved definitions.',
      columns: 2,
      items: [
        {
          id: 'pillar-1',
          icon: 'leadership',
          title: 'Pillar 1 — To be confirmed',
          description: 'Official pillar description will appear here.',
        },
        {
          id: 'pillar-2',
          icon: 'growth',
          title: 'Pillar 2 — To be confirmed',
          description: 'Official pillar description will appear here.',
        },
        {
          id: 'pillar-3',
          icon: 'community',
          title: 'Pillar 3 — To be confirmed',
          description: 'Official pillar description will appear here.',
        },
        {
          id: 'pillar-4',
          icon: 'clarity',
          title: 'Pillar 4 — To be confirmed',
          description: 'Official pillar description will appear here.',
        },
      ],
    },
    {
      id: '5p-formula',
      type: 'steps',
      title: '5P Formula',
      intro: 'PLACEHOLDER five-part formula — confirm names with leadership before launch.',
      items: [
        {
          id: 'p1',
          title: 'P1 — To be confirmed',
          description: 'Explanation for the first P will be published once approved.',
        },
        {
          id: 'p2',
          title: 'P2 — To be confirmed',
          description: 'Explanation for the second P will be published once approved.',
        },
        {
          id: 'p3',
          title: 'P3 — To be confirmed',
          description: 'Explanation for the third P will be published once approved.',
        },
        {
          id: 'p4',
          title: 'P4 — To be confirmed',
          description: 'Explanation for the fourth P will be published once approved.',
        },
        {
          id: 'p5',
          title: 'P5 — To be confirmed',
          description: 'Explanation for the fifth P will be published once approved.',
        },
      ],
    },
    {
      id: 'leadership-training',
      type: 'cards',
      title: 'Leadership Training',
      intro: 'Themes covered in leadership development sessions.',
      columns: 3,
      items: [
        {
          id: 'lt-1',
          icon: 'leadership',
          title: 'Team guidance',
          description: 'How to support new members with structure, empathy, and clear expectations.',
        },
        {
          id: 'lt-2',
          icon: 'training',
          title: 'Communication practice',
          description: 'Sessions that strengthen presenting, listening, and coaching conversations.',
        },
        {
          id: 'lt-3',
          icon: 'growth',
          title: 'Sustainable growth',
          description: 'Habits that help leaders grow teams without burnout or hype.',
        },
      ],
    },
    {
      id: 'video-library',
      type: 'gallery',
      title: 'Video Library',
      intro: 'Local placeholders for now. A dynamic media library can replace this in a later phase.',
      items: [
        {
          id: 'vid-1',
          icon: 'spark',
          title: 'Orientation overview',
          caption: 'Placeholder — embed or link when ready.',
          placeholderLabel: 'Video placeholder',
        },
        {
          id: 'vid-2',
          icon: 'spark',
          title: 'Product knowledge session',
          caption: 'Placeholder — embed or link when ready.',
          placeholderLabel: 'Video placeholder',
        },
        {
          id: 'vid-3',
          icon: 'spark',
          title: 'Leadership conversation',
          caption: 'Placeholder — embed or link when ready.',
          placeholderLabel: 'Video placeholder',
        },
      ],
      note: 'PLACEHOLDER: replace with real video URLs, thumbnails, and titles.',
    },
  ],
};
