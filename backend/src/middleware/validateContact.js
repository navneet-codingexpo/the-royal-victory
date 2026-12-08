import { z } from 'zod';

const enquiryTypes = [
  'contact-team',
  'join-our-team',
  'request-introduction',
  'pan-india-events',
  'support',
];

export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Please enter your full name (at least 2 characters).')
    .max(100, 'Name must be 100 characters or fewer.'),
  email: z
    .string()
    .trim()
    .email('Please enter a valid email address.')
    .max(254, 'Email must be 254 characters or fewer.'),
  phone: z
    .string()
    .trim()
    .max(30, 'Phone must be 30 characters or fewer.')
    .regex(/^[\d\s+().-]*$/, 'Phone contains invalid characters.')
    .optional()
    .or(z.literal('')),
  enquiryType: z.enum(enquiryTypes, {
    message: 'Please select a valid enquiry type.',
  }),
  message: z
    .string()
    .trim()
    .min(10, 'Please share a message of at least 10 characters.')
    .max(2000, 'Message must be 2000 characters or fewer.'),
});

export function validateContact(req, res, next) {
  const result = contactSchema.safeParse(req.body);

  if (!result.success) {
    const issues = result.error.issues || result.error.errors || [];
    const errors = issues.map((issue) => ({
      field: issue.path[0],
      message: issue.message,
    }));

    return res.status(400).json({
      ok: false,
      message: 'Please correct the highlighted fields and try again.',
      errors,
    });
  }

  req.validatedContact = {
    ...result.data,
    phone: result.data.phone || '',
  };

  return next();
}

export { enquiryTypes };
