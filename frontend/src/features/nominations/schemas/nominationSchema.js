
import { z } from 'zod'

const phoneSchema = z
  .string()
  .trim()
  .refine(
    (value) => {
      const digits = value.replace(/\D/g, '')
      return digits.length >= 10 && digits.length <= 15
    },
    'Enter a valid mobile number'
  )

const optionalUrlSchema = z
  .string()
  .trim()
  .refine(
    (value) => value === '' || z.string().url().safeParse(value).success,
    'Enter a valid profile URL'
  )

export const nominationSchema = z
  .object({
    nominationFor: z.enum(['self', 'someone'], {
      error: 'Please select whom you are nominating',
    }),

    awardId: z.string().min(1, 'Please select an award category'),

    nomineeName: z
      .string()
      .trim()
      .min(2, 'Name must contain at least 2 characters')
      .max(100, 'Name cannot exceed 100 characters'),

    ageGroup: z.enum(['8-17', '18+'], {
      error: 'Please select an age group',
    }),

    mobile: phoneSchema,

    email: z.string().trim().email('Enter a valid email address'),

    socialMediaUrl: optionalUrlSchema,

    biography: z
      .string()
      .trim()
      .min(30, 'Biography must contain at least 30 characters')
      .max(1000, 'Biography cannot exceed 1000 characters'),

    guardianName: z.string().optional(),
    guardianRelationship: z.string().optional(),
    guardianMobile: z.string().optional(),
    guardianEmail: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.ageGroup === '8-17') {
      if (!data.guardianName?.trim()) {
        ctx.addIssue({
          code: 'custom',
          path: ['guardianName'],
          message: 'Parent/legal guardian name is required',
        })
      }

      if (!data.guardianRelationship?.trim()) {
        ctx.addIssue({
          code: 'custom',
          path: ['guardianRelationship'],
          message: 'Please select relationship with nominee',
        })
      }

      if (!data.guardianMobile?.trim()) {
        ctx.addIssue({
          code: 'custom',
          path: ['guardianMobile'],
          message: 'Guardian mobile number is required',
        })
      } else {
        const digits = data.guardianMobile.replace(/\D/g, '')

        if (digits.length < 10 || digits.length > 15) {
          ctx.addIssue({
            code: 'custom',
            path: ['guardianMobile'],
            message: 'Enter a valid guardian mobile number',
          })
        }
      }

      if (
        data.guardianEmail?.trim() &&
        !z.string().email().safeParse(data.guardianEmail).success
      ) {
        ctx.addIssue({
          code: 'custom',
          path: ['guardianEmail'],
          message: 'Enter a valid guardian email address',
        })
      }
    }
  })
