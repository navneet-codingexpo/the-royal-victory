/**
 * EDITABLE — Events & Media page
 * Uses local arrays for Phase 1. Can become dynamic (CMS/API) later.
 * PLACEHOLDER: replace with real dates, venues, and media.
 */

export const eventsContent = {
  pageIntro: {
    eyebrow: 'Events & Media',
    title: 'Events & Media',
    text: 'Upcoming programmes, webinars, seminars, and media galleries. Entries below are local placeholders until a dynamic feed is connected.',
  },
  sections: [
    {
      id: 'upcoming-events',
      type: 'cards',
      title: 'Upcoming Events',
      intro: 'Next gatherings on the calendar.',
      columns: 3,
      items: [
        {
          id: 'ue-1',
          icon: 'calendar',
          title: 'Event title to be confirmed',
          tag: 'Upcoming',
          meta: 'Date TBD',
          description: 'Venue, agenda, and registration details will appear once published.',
        },
        {
          id: 'ue-2',
          icon: 'calendar',
          title: 'Event title to be confirmed',
          tag: 'Upcoming',
          meta: 'Date TBD',
          description: 'Venue, agenda, and registration details will appear once published.',
        },
        {
          id: 'ue-3',
          icon: 'calendar',
          title: 'Event title to be confirmed',
          tag: 'Upcoming',
          meta: 'Date TBD',
          description: 'Venue, agenda, and registration details will appear once published.',
        },
      ],
    },
    {
      id: 'webinars',
      type: 'list',
      title: 'Webinars',
      intro: 'Online learning sessions.',
      items: [
        {
          id: 'wb-1',
          title: 'Webinar placeholder',
          description: 'Topic, host, and join link to be confirmed.',
        },
        {
          id: 'wb-2',
          title: 'Webinar placeholder',
          description: 'Topic, host, and join link to be confirmed.',
        },
      ],
    },
    {
      id: 'seminars',
      type: 'list',
      title: 'Seminars',
      intro: 'In-person or hybrid seminar formats.',
      items: [
        {
          id: 'sm-1',
          title: 'Seminar placeholder',
          description: 'Theme, city, and schedule to be confirmed.',
        },
        {
          id: 'sm-2',
          title: 'Seminar placeholder',
          description: 'Theme, city, and schedule to be confirmed.',
        },
      ],
    },
    {
      id: 'training-calendar',
      type: 'cards',
      title: 'Training Calendar',
      intro: 'A simple local calendar list for now.',
      columns: 2,
      items: [
        {
          id: 'tc-1',
          icon: 'training',
          title: 'Training slot placeholder',
          meta: 'Schedule TBD',
          description: 'Session type, facilitator, and timing will be added when ready.',
        },
        {
          id: 'tc-2',
          icon: 'training',
          title: 'Training slot placeholder',
          meta: 'Schedule TBD',
          description: 'Session type, facilitator, and timing will be added when ready.',
        },
      ],
      note: 'PLACEHOLDER: later phase can load this from an API or CMS.',
    },
    {
      id: 'photo-gallery',
      type: 'gallery',
      title: 'Photo Gallery',
      intro: 'Event photography placeholders.',
      items: [
        {
          id: 'pg-1',
          title: 'Photo set placeholder',
          caption: 'Add approved event photos with captions.',
          placeholderLabel: 'Photo placeholder',
          icon: 'spark',
        },
        {
          id: 'pg-2',
          title: 'Photo set placeholder',
          caption: 'Add approved event photos with captions.',
          placeholderLabel: 'Photo placeholder',
          icon: 'spark',
        },
        {
          id: 'pg-3',
          title: 'Photo set placeholder',
          caption: 'Add approved event photos with captions.',
          placeholderLabel: 'Photo placeholder',
          icon: 'spark',
        },
      ],
    },
    {
      id: 'video-gallery',
      type: 'gallery',
      title: 'Video Gallery',
      intro: 'Highlight reels and session recordings.',
      items: [
        {
          id: 'vg-1',
          title: 'Video placeholder',
          caption: 'Embed or link when media is ready.',
          placeholderLabel: 'Video placeholder',
          icon: 'spark',
        },
        {
          id: 'vg-2',
          title: 'Video placeholder',
          caption: 'Embed or link when media is ready.',
          placeholderLabel: 'Video placeholder',
          icon: 'spark',
        },
        {
          id: 'vg-3',
          title: 'Video placeholder',
          caption: 'Embed or link when media is ready.',
          placeholderLabel: 'Video placeholder',
          icon: 'spark',
        },
      ],
    },
  ],
};
