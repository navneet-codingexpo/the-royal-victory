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
const awarenessLevels = ['yes', 'little', 'no'];
const interestLevels = ['interested', 'know-more', 'guidance'];

const mobilePattern = /^\d{10}$/;

export const joinSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Please enter your full name (at least 2 characters).')
    .max(100, 'Name must be 100 characters or fewer.'),
  mobile: z
    .string()
    .trim()
    .regex(mobilePattern, 'Please enter a 10-digit mobile number.'),
  email: z
    .string()
    .trim()
    .email('Please enter a valid email address.')
    .max(254, 'Email must be 254 characters or fewer.'),
  city: z
    .string()
    .trim()
    .min(2, 'Please enter your city.')
    .max(80, 'City must be 80 characters or fewer.'),
  state: z
    .string()
    .trim()
    .min(2, 'Please enter your state.')
    .max(80, 'State must be 80 characters or fewer.'),
  education: z
    .string()
    .trim()
    .min(2, 'Please share your educational background.')
    .max(1000, 'Educational background must be 1000 characters or fewer.'),
  occupation: z.enum(occupations, {
    message: 'Please select your current occupation.',
  }),
  experience: z.enum(experienceLevels, {
    message: 'Please select your direct selling experience.',
  }),
  companyName: z
    .string()
    .trim()
    .max(120, 'Company name must be 120 characters or fewer.')
    .optional()
    .or(z.literal('')),
  awplAwareness: z.enum(awarenessLevels, {
    message: 'Please tell us how familiar you are with AWPL.',
  }),
  interest: z.enum(interestLevels, {
    message: 'Please tell us how you would like to explore this opportunity.',
  }),
  consent: z.literal(true, {
    message: 'Please confirm your details and consent to being contacted.',
  }),
});

export function validateJoin(req, res, next) {
  const result = joinSchema.safeParse(req.body);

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

  req.validatedJoin = {
    ...result.data,
    companyName: result.data.companyName || '',
  };

  return next();
}
