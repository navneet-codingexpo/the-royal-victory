/**
 * EDITABLE CONTACT PAGE CONTENT
 */

export const contactContent = {
  pageIntro: {
    title: 'Contact Us',
    text: 'Choose the path that fits your enquiry. One form covers every request so your message reaches the right conversation.',
  },

  pathways: [
    {
      id: 'contact-team',
      title: 'Contact Team',
      description:
        'General questions about The Royal Victory, our programmes, or how we work with teams.',
    },
    {
      id: 'join-our-team',
      title: 'Join Our Team',
      description:
        'Interested in contributing as a learner, volunteer, or team member? Tell us a little about yourself.',
    },
    {
      id: 'request-introduction',
      title: 'Request an Introduction',
      description:
        'Ask for a guided introduction to our approach, community, or next learning step.',
    },
    {
      id: 'pan-india-events',
      title: 'Pan-India Events',
      description:
        'Ask about upcoming workshops, recognition gatherings, and community programmes across India.',
    },
  ],

  form: {
    title: 'Send a message',
    intro: 'All fields marked required must be completed. Phone is optional.',
    enquiryOptions: [
      { value: 'contact-team', label: 'Contact Team' },
      { value: 'join-our-team', label: 'Join Our Team' },
      { value: 'request-introduction', label: 'Request an Introduction' },
      { value: 'pan-india-events', label: 'Pan-India Events' },
      { value: 'support', label: 'Support' },
    ],
    successTitle: 'Message received',
    errorTitle: 'Unable to send',
  },

  reachUs: {
    panIndiaTitle: 'Pan-India Events',
    panIndiaText:
      'We host and support learning programmes across India. Contact us for city sessions, workshops, and recognition gatherings near you.',
    socialLabel: 'Follow us',
  },

  unconfiguredNotice:
    'Direct contact details will appear here once the organisation publishes them. Until then, please use the form below.',
};
