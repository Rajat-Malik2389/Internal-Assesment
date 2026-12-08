
import { z } from 'zod'

const awardFields = {
  title: z
    .string()
    .trim()
    .min(3, 'Award title must contain at least 3 characters')
    .max(100, 'Award title cannot exceed 100 characters'),

  category: z
    .string()
    .trim()
    .min(2, 'Category is required')
    .max(80),

  description: z
    .string()
    .trim()
    .min(20, 'Description must contain at least 20 characters')
    .max(500),

  eligibility: z
    .string()
    .trim()
    .min(10, 'Eligibility criteria must contain at least 10 characters')
    .max(500),

  ageGroup: z.enum(['All ages', '8-17', '18+']),

  status: z.enum(['Active', 'Inactive']),
}

export const createAwardSchema = z.object(awardFields)

export const updateAwardSchema = z
  .object(awardFields)
  .partial()
  .refine(
    (data) => Object.keys(data).length > 0,
    'At least one field is required to update an award'
  )
