/**
 * EDITABLE — Member dashboard metrics
 */

export const dashboardContent = {
  title: 'Admin Dashboard',
  intro: 'Overview of Team Royal Victory activity.',
  metrics: [
    {
      id: 'webinar-registration',
      label: 'Total Webinar Registration',
      value: 0,
      note: 'Registrations received from the seminar form',
      target: 'seminar',
    },
    {
      id: 'gallery-photos',
      label: 'Number of Photos in Gallery',
      value: 0,
      note: 'Photos saved in the gallery',
      target: 'gallery',
    },
    {
      id: 'blog-photos',
      label: 'Number of Blogs',
      value: 0,
      note: 'Blog posts saved in the admin panel',
      target: 'blogs',
    },
    {
      id: 'enquiries',
      label: 'Numbers of Enquiry',
      value: 0,
      note: 'Contact messages and Join our team registrations',
      target: 'inquiry',
    },
  ],
};
