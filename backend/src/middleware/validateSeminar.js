import { z } from 'zod';

const occupations = [
  'student',
  'business-owner',
  'salaried',
  'self-employed',
  'direct-selling',
  'homemaker',
  'other',
];

const experienceLevels = ['fresher', 'under-1', '1-3', '3-5', '5-10', '10-plus'];

const focusAreas = [
  'business-development',
  'business-product',
  'communication',
  'goal-setting',
  'customer',
  'team',
  'leadership',
];

const mobilePattern = /^(?:\+91[\s-]?)?[6-9]\d{9}$/;

export const seminarSchema = z.object({
  eventId: z.string().trim().max(40).optional().or(z.literal('')),
  eventTitle: z.string().trim().max(160).optional().or(z.literal('')),
  fullName: z
    .string()
    .trim()
    .min(2, 'Please enter your full name (at least 2 characters).')
    .max(100, 'Name must be 100 characters or fewer.'),
  mobile: z
    .string()
    .trim()
    .regex(mobilePattern, 'Please enter a valid 10-digit mobile number.'),
  email: z
    .string()
    .trim()
    .email('Please enter a valid email address.')
    .max(254, 'Email must be 254 characters or fewer.'),
  city: z.string().trim().min(2, 'Please enter your city.').max(80),
  state: z.string().trim().min(2, 'Please enter your state.').max(80),
  occupation: z.enum(occupations, {
    message: 'Please select your current occupation.',
  }),
  experience: z.enum(experienceLevels, {
    message: 'Please select your direct selling experience.',
  }),
  focusArea: z.enum(focusAreas, {
    message: 'Please choose the area you would most like to develop.',
  }),
  expectation: z
    .string()
    .trim()
    .min(10, 'Please share what you expect to gain (at least 10 characters).')
    .max(1000, 'This must be 1000 characters or fewer.'),
  consent: z.literal(true, {
    message: 'Please confirm your details and consent to being contacted.',
  }),
});

export function validateSeminar(req, res, next) {
  const result = seminarSchema.safeParse(req.body);

  if (!result.success) {
    const issues = result.error.issues || result.error.errors || [];
    return res.status(400).json({
      ok: false,
      message: 'Please correct the highlighted fields and try again.',
      errors: issues.map((issue) => ({
        field: issue.path[0],
        message: issue.message,
      })),
    });
  }

  req.validatedSeminar = {
    ...result.data,
    eventId: result.data.eventId || '',
    eventTitle: result.data.eventTitle || '',
  };

  return next();
}
