/**
 * EDITABLE HOME PAGE CONTENT
 * PLACEHOLDER notes mark copy that should be reviewed with real company facts.
 * Do not invent credentials, statistics, testimonials, or results.
 */

export const homeContent = {
  hero: {
    eyebrow: 'Direct selling education & community',
    headline: 'Build clarity. Grow leaders. Strengthen your team.',
    introduction:
      'The Royal Victory helps direct selling professionals learn practical skills, develop leadership habits, and grow supportive communities—step by step.',
    primaryCta: { label: 'About Us', to: '/about' },
    secondaryCta: { label: 'Contact Us', to: '/contact' },
  },

  /**
   * Counter strip — PLACEHOLDER values until leadership confirms real figures.
   * Replace `value` fields with approved numbers before launch.
   */
  stats: {
    title: 'Growing with purpose',
    intro: 'A snapshot of our focus. Final numbers will be published once confirmed.',
    items: [
      {
        id: 'stat-years',
        value: 10,
        suffix: '+',
        label: 'Years of community work',
        note: 'Placeholder — confirm founding timeline',
      },
      {
        id: 'stat-sessions',
        value: 100,
        suffix: '+',
        label: 'Learning sessions hosted',
        note: 'Placeholder — replace with approved count',
      },
      {
        id: 'stat-members',
        value: 500,
        suffix: '+',
        label: 'Members supported',
        note: 'Placeholder — replace with approved count',
      },
      {
        id: 'stat-cities',
        value: 12,
        suffix: '+',
        label: 'Cities connected',
        note: 'Placeholder — replace with approved count',
      },
    ],
  },

  introStory: {
    title: 'Learning that strengthens real teams',
    text: 'The Royal Victory brings structure to direct selling education—so members can practise communication, leadership, and community habits with clarity instead of guesswork.',
    points: [
      { id: 'is-1', icon: 'leadership', label: 'Leadership growth' },
      { id: 'is-2', icon: 'growth', label: 'Sales conversations' },
      { id: 'is-3', icon: 'spark', label: 'Public speaking confidence' },
      { id: 'is-4', icon: 'education', label: 'Personal development' },
    ],
    cta: { label: 'Read our story', to: '/about' },
  },

  whatWeDo: {
    title: 'What We Do',
    intro:
      'We focus on education, training, and community development for people building careers in direct selling.',
    items: [
      {
        id: 'education',
        icon: 'education',
        title: 'Education',
        description:
          'Clear learning paths that explain industry fundamentals, ethical selling, and sustainable team growth.',
      },
      {
        id: 'training',
        icon: 'training',
        title: 'Training',
        description:
          'Workshops and practice sessions designed to improve communication, presentation, and leadership skills.',
      },
      {
        id: 'community',
        icon: 'community',
        title: 'Community Development',
        description:
          'Spaces where members encourage one another, share progress, and stay accountable to shared goals.',
      },
    ],
  },

  /**
   * Learning pathways — original wording for The Royal Victory.
   * Inspired by common training themes; not copied from any reference site.
   */
  programs: {
    eyebrow: 'Learning pathways',
    title: 'Eight pathways built for everyday direct sellers',
    intro:
      'From first conversations to leadership habits—each pathway is designed to be practical, ethical, and easy to revisit.',
    items: [
      {
        id: 'prog-01',
        icon: 'spark',
        title: 'Why Direct Selling?',
        description:
          'Understand the model with clear language—how relationships, product knowledge, and consistency create a sustainable path.',
        to: '/business-opportunity',
      },
      {
        id: 'prog-02',
        icon: 'leadership',
        title: 'Leadership Development',
        description:
          'Learn how to guide people with structure, empathy, and accountability—so teams grow with trust, not pressure.',
        to: '/learning-development',
      },
      {
        id: 'prog-03',
        icon: 'spark',
        title: 'Public Speaking Confidence',
        description:
          'Build presence for meetings and stage moments: clearer delivery, calmer nerves, and messages people remember.',
        to: '/learning-development',
      },
      {
        id: 'prog-04',
        icon: 'clarity',
        title: 'Goals & Follow-Through',
        description:
          'Turn ambition into weekly actions—set targets you can measure and habits you can keep.',
        to: '/learning-development',
      },
      {
        id: 'prog-05',
        icon: 'growth',
        title: 'Conversation to Commitment',
        description:
          'Practise prospecting, presenting, and closing with honesty—helpful dialogue instead of hard selling.',
        to: '/learning-development',
      },
      {
        id: 'prog-06',
        icon: 'shield',
        title: 'Mindset for Long-Term Victory',
        description:
          'Strengthen discipline, resilience, and daily preparation so progress continues after the excitement fades.',
        to: '/learning-development',
      },
      {
        id: 'prog-07',
        icon: 'community',
        title: 'Sales & Communication Craft',
        description:
          'Improve listening, storytelling, and follow-up so every conversation feels respectful and purposeful.',
        to: '/learning-development',
      },
      {
        id: 'prog-08',
        icon: 'training',
        title: 'Personal Mentorship Conversations',
        description:
          'Request guided one-to-one support when you need clarity on next steps, habits, or team challenges.',
        to: '/contact',
      },
    ],
  },

  highlights: {
    title: 'Why Teams Choose Us',
    intro: 'A focused approach that keeps learning practical and people-centred.',
    items: [
      {
        id: 'practical',
        icon: 'spark',
        title: 'Practical by design',
        description:
          'Sessions emphasise habits you can apply in conversations, meetings, and day-to-day team building.',
      },
      {
        id: 'leadership',
        icon: 'leadership',
        title: 'Leadership readiness',
        description:
          'Support for emerging leaders who want to guide others with structure, empathy, and consistency.',
      },
      {
        id: 'community',
        icon: 'community',
        title: 'Community first',
        description:
          'Growth is stronger when people learn together—so connection and culture sit at the centre of our work.',
      },
      {
        id: 'clarity',
        icon: 'clarity',
        title: 'Clarity over hype',
        description:
          'We communicate openly about process and expectations. Results depend on effort, coaching, and time.',
      },
    ],
  },

  gallery: {
    title: 'Moments from our community',
    intro:
      'Glimpses from learning sessions, leadership gatherings, and recognition evenings across the network.',
    cta: { label: 'View Events & Media', to: '/events-media' },
    items: [
      {
        id: 'gal-1',
        src: '/gallery/01.jpg',
        alt: 'Leadership conference session with audience',
        caption: 'Leadership conference',
      },
      {
        id: 'gal-2',
        src: '/gallery/02.jpg',
        alt: 'Team workshop and training discussion',
        caption: 'Training workshop',
      },
      {
        id: 'gal-3',
        src: '/gallery/03.jpg',
        alt: 'Recognition and celebration evening',
        caption: 'Recognition evening',
      },
      {
        id: 'gal-4',
        src: '/gallery/04.png',
        alt: 'Interactive seminar with seated members',
        caption: 'Member seminar',
      },
      {
        id: 'gal-5',
        src: '/gallery/05.png',
        alt: 'Business meeting and learning circle',
        caption: 'Learning circle',
      },
      {
        id: 'gal-6',
        src: '/gallery/06.png',
        alt: 'Large community gathering in conference hall',
        caption: 'Community gathering',
      },
    ],
  },

  featuredEvents: {
    title: 'Upcoming gatherings',
    intro: 'A preview of community programmes. Full calendar lives on Events & Media.',
    cta: { label: 'View all events', to: '/events-media' },
    registerTo: '/contact',
    /**
     * Dummy sample events for layout — replace with approved dates and venues.
     */
    items: [
      {
        id: 'fe-1',
        dateLabel: '12 Apr 2026',
        title: 'Leadership orientation session',
        place: 'Andheri West, Mumbai',
      },
      {
        id: 'fe-2',
        dateLabel: '26 Apr 2026',
        title: 'Product knowledge workshop',
        place: 'Connaught Place, New Delhi',
      },
      {
        id: 'fe-3',
        dateLabel: '10 May 2026',
        title: 'Community recognition evening',
        place: 'Banjara Hills, Hyderabad',
      },
      {
        id: 'fe-4',
        dateLabel: '24 May 2026',
        title: 'New member welcome meetup',
        place: 'Koramangala, Bengaluru',
      },
      {
        id: 'fe-5',
        dateLabel: '07 Jun 2026',
        title: 'Sales conversation practice lab',
        place: 'SG Highway, Ahmedabad',
      },
      {
        id: 'fe-6',
        dateLabel: '21 Jun 2026',
        title: 'Public speaking clinic',
        place: 'Salt Lake, Kolkata',
      },
    ],
  },

  /**
   * Latest updates — local array for now.
   * PLACEHOLDER: replace with real announcements when ready.
   */
  latestUpdates: {
    title: 'Latest Updates',
    intro: 'Notes from the team while Events & Media and Resources continue to expand.',
    items: [
      {
        id: 'update-1',
        date: '2026-03-01',
        title: 'Website sections expanding',
        summary:
          'Home now includes learning pathways and community highlights. More media and downloads will follow.',
        tag: 'Announcement',
      },
      {
        id: 'update-2',
        date: '2026-02-15',
        title: 'Training calendar — details coming soon',
        summary:
          'Upcoming workshop dates and venues will be published once schedules are finalised.',
        tag: 'Training',
      },
      {
        id: 'update-3',
        date: '2026-02-01',
        title: 'Community guidelines draft',
        summary:
          'We are preparing clear community guidelines so new members know how we learn and support one another.',
        tag: 'Community',
      },
      {
        id: 'update-4',
        date: '2026-01-20',
        title: 'Mumbai orientation announced',
        summary:
          'A welcome session for new members is being planned in Andheri West, Mumbai.',
        tag: 'Events',
      },
      {
        id: 'update-5',
        date: '2026-01-10',
        title: 'Leadership pathway refresh',
        summary:
          'Updated learning notes for team mentors are being prepared for the next coaching cycle.',
        tag: 'Learning',
      },
      {
        id: 'update-6',
        date: '2025-12-18',
        title: 'Year-end community note',
        summary:
          'Thank you to members across cities for consistent practice, support, and shared progress.',
        tag: 'Community',
      },
    ],
  },

  closingCta: {
    title: 'Ready to take the next step?',
    text: 'Ask about learning pathways, team introductions, or upcoming sessions. We will point you to the most helpful next conversation.',
    cta: { label: 'Contact Us', to: '/contact' },
  },
};
