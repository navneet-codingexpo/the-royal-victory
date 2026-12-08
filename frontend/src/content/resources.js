/**
 * EDITABLE — Resources page
 * Local catalogue for now; downloads can become dynamic later.
 * PLACEHOLDER: only link real files once approved.
 */

export const resourcesContent = {
  pageIntro: {
    eyebrow: 'Resources',
    title: 'Resources',
    text: 'Business presentations, brochures, training materials, and tools. Items below are placeholders until files and permissions are confirmed.',
  },
  sections: [
    {
      id: 'business-presentations',
      type: 'cards',
      title: 'Business Presentations',
      intro: 'Slides and talk tracks for introductions and meetings.',
      columns: 3,
      items: [
        {
          id: 'bp-1',
          icon: 'education',
          title: 'Presentation placeholder',
          tag: 'Coming soon',
          description: 'Title, language, and download link to be confirmed.',
        },
        {
          id: 'bp-2',
          icon: 'education',
          title: 'Presentation placeholder',
          tag: 'Coming soon',
          description: 'Title, language, and download link to be confirmed.',
        },
        {
          id: 'bp-3',
          icon: 'education',
          title: 'Presentation placeholder',
          tag: 'Coming soon',
          description: 'Title, language, and download link to be confirmed.',
        },
      ],
    },
    {
      id: 'digital-brochures',
      type: 'list',
      title: 'Digital Brochures',
      intro: 'Shareable PDFs and one-pagers.',
      items: [
        {
          id: 'db-1',
          title: 'Brochure placeholder',
          description: 'File name and approved download URL pending.',
        },
        {
          id: 'db-2',
          title: 'Brochure placeholder',
          description: 'File name and approved download URL pending.',
        },
      ],
    },
    {
      id: 'training-materials',
      type: 'cards',
      title: 'Training Materials',
      intro: 'Worksheets and session companions for Learning Academy topics.',
      columns: 2,
      items: [
        {
          id: 'tm-1',
          icon: 'training',
          title: 'Material placeholder',
          description: 'Module name, format, and access notes to be added.',
        },
        {
          id: 'tm-2',
          icon: 'training',
          title: 'Material placeholder',
          description: 'Module name, format, and access notes to be added.',
        },
      ],
    },
    {
      id: 'business-tools',
      type: 'list',
      title: 'Business Tools',
      intro: 'Checklists and planners that support day-to-day activity.',
      items: [
        {
          id: 'bt-1',
          title: 'Tool placeholder',
          description: 'Describe the tool and how members should use it once ready.',
        },
        {
          id: 'bt-2',
          title: 'Tool placeholder',
          description: 'Describe the tool and how members should use it once ready.',
        },
        {
          id: 'bt-3',
          title: 'Tool placeholder',
          description: 'Describe the tool and how members should use it once ready.',
        },
      ],
    },
    {
      id: 'downloads',
      type: 'cards',
      title: 'Downloads',
      intro: 'Central list of downloadable assets. No broken links—items stay “coming soon” until files exist.',
      columns: 3,
      items: [
        {
          id: 'dl-1',
          icon: 'spark',
          title: 'Download placeholder',
          tag: 'Unavailable',
          description: 'File will be enabled here after upload and review.',
        },
        {
          id: 'dl-2',
          icon: 'spark',
          title: 'Download placeholder',
          tag: 'Unavailable',
          description: 'File will be enabled here after upload and review.',
        },
        {
          id: 'dl-3',
          icon: 'spark',
          title: 'Download placeholder',
          tag: 'Unavailable',
          description: 'File will be enabled here after upload and review.',
        },
      ],
      note: 'PLACEHOLDER: later phase can serve files from storage with authenticated access if needed.',
    },
  ],
};
