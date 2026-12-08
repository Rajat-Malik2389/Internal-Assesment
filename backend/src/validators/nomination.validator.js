
import { z } from 'zod'

const phoneSchema = z
  .string()
  .trim()
  .refine((value) => {
    const digits = value.replace(/\D/g, '')
    return digits.length >= 10 && digits.length <= 15
  }, 'Enter a valid mobile number')

const guardianSchema = z.object({
  name: z.string().trim().min(2).max(100),

  relationship: z.enum([
    'Father',
    'Mother',
    'Legal Guardian',
    'Other',
  ]),

  mobile: phoneSchema,

  email: z
    .string()
    .trim()
    .refine(
      (value) =>
        value === '' ||
        z.string().email().safeParse(value).success,
      'Enter a valid guardian email'
    )
    .optional()
    .default(''),
})

export const createNominationSchema = z
  .object({
    awardId: z
      .string()
      .regex(/^[a-fA-F0-9]{24}$/, 'Invalid award ID'),

    nominationFor: z.enum(['self', 'someone']),

    nomineeName: z
      .string()
      .trim()
      .min(2, 'Nominee name is required')
      .max(100),

    ageGroup: z.enum(['8-17', '18+']),

    mobile: phoneSchema,

    email: z
      .string()
      .trim()
      .email('Enter a valid email address'),

    socialMediaUrl: z
      .string()
      .trim()
      .refine(
        (value) =>
          value === '' ||
          z.string().url().safeParse(value).success,
        'Enter a valid social media URL'
      )
      .optional()
      .default(''),

    biography: z
      .string()
      .trim()
      .min(30, 'Biography must contain at least 30 characters')
      .max(1000),

    guardian: guardianSchema.optional(),
  })
  .superRefine((data, ctx) => {
    if (data.ageGroup === '8-17' && !data.guardian) {
      ctx.addIssue({
        code: 'custom',
        path: ['guardian'],
        message: 'Parent/legal guardian information is required',
      })
    }

    if (data.ageGroup === '18+' && data.guardian) {
      ctx.addIssue({
        code: 'custom',
        path: ['guardian'],
        message: 'Guardian information is only applicable to ages 8–17',
      })
    }
  })

export const updateNominationStatusSchema = z
  .object({
    status: z.enum(['Pending', 'Accepted', 'Rejected']).optional(),

    adminRemarks: z
      .string()
      .trim()
      .max(1000, 'Admin remarks cannot exceed 1000 characters')
      .optional(),
  })
  .refine(
    (data) =>
      data.status !== undefined ||
      data.adminRemarks !== undefined,
    'At least one update field is required'
  )
