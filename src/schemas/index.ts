import { z } from 'zod'

// ============================================
// Backlink Form Schema
// ============================================
export const backlinkFormSchema = z.object({
  url: z.url({ message: 'Please enter a valid URL' }),
  title: z
    .string()
    .min(1, 'Title is required')
    .max(200, 'Title must be 200 characters or less'),
  dr: z
    .union([z.string(), z.number(), z.null()])
    .transform((val) => {
      if (val === null || val === '') return null
      const num = typeof val === 'string' ? parseInt(val, 10) : val
      return isNaN(num) ? null : num
    })
    .pipe(
      z
        .number()
        .min(0, 'DR must be at least 0')
        .max(100, 'DR must be at most 100')
        .nullable(),
    )
    .optional(),
  category: z
    .enum([
      'Open Source',
      'Dev Tool',
      'AI Tool',
      'Boilerplates',
      'Anything',
      'Directories',
    ])
    .optional()
    .nullable(),
  price: z
    .union([z.string(), z.number(), z.null()])
    .transform((val) => {
      if (val === null || val === '') return null
      const num = typeof val === 'string' ? parseFloat(val) : val
      return isNaN(num) ? null : num
    })
    .pipe(z.number().min(0, 'Price must be non-negative').nullable())
    .optional(),
  priceType: z.enum(['Free', 'Mixed', 'Paid'], {
    message: 'Price type is required',
  }),
  dofollow: z.boolean().default(false),
  account: z.enum(['required', 'optional'], {
    message: 'Account type is required',
  }),
  traffic: z
    .union([z.string(), z.number(), z.null()])
    .transform((val) => {
      if (val === null || val === '') return null
      const num = typeof val === 'string' ? parseInt(val, 10) : val
      return isNaN(num) ? null : num
    })
    .pipe(z.number().min(0, 'Traffic must be non-negative').nullable())
    .optional(),
  notes: z
    .string()
    .optional()
    .transform((val) => val?.trim() || null),
})

export type BacklinkFormValues = z.infer<typeof backlinkFormSchema>

// ============================================
// Project Form Schema
// ============================================
export const projectFormSchema = z.object({
  name: z
    .string()
    .min(1, 'Project name is required')
    .max(100, 'Project name must be 100 characters or less'),
  domain: z
    .string()
    .optional()
    .transform((val) => val?.trim() || '')
    .pipe(
      z
        .string()
        .refine(
          (val) =>
            val === '' ||
            /^([a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,}$/.test(
              val,
            ),
          'Please enter a valid domain (e.g., example.com)',
        ),
    ),
})

export type ProjectFormValues = z.infer<typeof projectFormSchema>

// ============================================
// Backlinks Filter Schema
// ============================================
export const backlinksFiltersSchema = z.object({
  search: z.string().default(''),
  category: z
    .enum([
      'Open Source',
      'Dev Tool',
      'AI Tool',
      'Boilerplates',
      'Anything',
      'Directories',
    ])
    .optional(),
  priceType: z.enum(['Free', 'Mixed', 'Paid']).optional(),
  dofollow: z.boolean().optional(),
  account: z.enum(['required', 'optional']).optional(),
  sortBy: z
    .enum(['dr', 'price', 'createdAt', 'title', 'traffic'])
    .default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
})

export type BacklinksFiltersValues = z.infer<typeof backlinksFiltersSchema>

// ============================================
// Project Backlinks Filter Schema
// ============================================
export const projectBacklinksFiltersSchema = z.object({
  search: z.string().default(''),
  status: z.enum(['PENDING', 'WAITING', 'SUBMITTED', 'SKIPPED']).optional(),
  category: z
    .enum([
      'Open Source',
      'Dev Tool',
      'AI Tool',
      'Boilerplates',
      'Anything',
      'Directories',
    ])
    .optional(),
  priceType: z.enum(['Free', 'Mixed', 'Paid']).optional(),
  dofollow: z.boolean().optional(),
  account: z.enum(['required', 'optional']).optional(),
  sortBy: z
    .enum(['dr', 'price', 'title', 'traffic', 'status', 'submittedAt'])
    .default('title'),
  sortOrder: z.enum(['asc', 'desc']).default('asc'),
})

export type ProjectBacklinksFiltersValues = z.infer<
  typeof projectBacklinksFiltersSchema
>

// ============================================
// Backlink Import Schema
// ============================================
export const backlinkImportItemSchema = z.object({
  url: z.url({ message: 'Invalid URL' }),
  title: z.string().min(1, 'Title is required').max(200, 'Title too long'),
  dr: z.number().min(0).max(100).nullable().optional(),
  traffic: z.number().min(0).nullable().optional(),
  category: z
    .enum([
      'Open Source',
      'Dev Tool',
      'AI Tool',
      'Boilerplates',
      'Anything',
      'Directories',
    ])
    .nullable()
    .optional(),
  price: z.number().min(0).nullable().optional(),
  priceType: z.enum(['Free', 'Mixed', 'Paid']),
  dofollow: z.boolean(),
  account: z.enum(['required', 'optional']),
  notes: z.string().nullable().optional(),
})

export const backlinkImportSchema = z.array(backlinkImportItemSchema)

export type BacklinkImportItem = z.infer<typeof backlinkImportItemSchema>
