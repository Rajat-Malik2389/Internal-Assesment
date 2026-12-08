
import { z } from 'zod'

export const awardSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, 'Award title must contain at least 3 characters')
    .max(100, 'Award title cannot exceed 100 characters'),

  category: z
    .string()
    .trim()
    .min(2, 'Category is required'),

  description: z
    .string()
    .trim()
    .min(20, 'Description must contain at least 20 characters')
    .max(500, 'Description cannot exceed 500 characters'),

  eligibility: z
    .string()
    .trim()
    .min(10, 'Eligibility criteria must contain at least 10 characters')
    .max(500, 'Eligibility cannot exceed 500 characters'),

  ageGroup: z.enum(['All ages', '8-17', '18+']),

  status: z.enum(['Active', 'Inactive']),
})
