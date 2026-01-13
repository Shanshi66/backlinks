import { z } from 'zod'
import { backlinks, projectBacklinks } from '@/db/schema'

// ============================================
// 从 Drizzle Schema 推导的枚举类型
// ============================================

/** 价格类型: 'Free' | 'Mixed' | 'Paid' */
export type PriceType = (typeof backlinks.priceType.enumValues)[number]

/** 账号要求: 'required' | 'optional' */
export type Account = (typeof backlinks.account.enumValues)[number]

/** 分类: 'Open Source' | 'Dev Tool' | 'AI Tool' | 'Boilerplates' | 'Anything' | 'Directories' */
export type Category = (typeof backlinks.category.enumValues)[number]

/** 状态: 'PENDING' | 'SUBMITTED' | 'SKIPPED' */
export type Status = (typeof projectBacklinks.status.enumValues)[number]

// ============================================
// 通用类型
// ============================================

/** 排序方向 */
export type SortOrder = 'asc' | 'desc'

// ============================================
// 排序字段类型 (两个业务场景不同)
// ============================================

/** 外链库排序字段 */
export type BacklinksSortBy =
  | 'dr'
  | 'price'
  | 'createdAt'
  | 'title'
  | 'traffic'
  | 'failCount'

/** 项目外链排序字段 */
export type ProjectBacklinksSortBy =
  | 'dr'
  | 'price'
  | 'title'
  | 'traffic'
  | 'status'
  | 'submittedAt'
  | 'failCount'

// ============================================
// 重导出实体类型
// ============================================

export type {
  Backlink,
  NewBacklink,
  Project,
  NewProject,
  ProjectBacklink,
  NewProjectBacklink,
} from '@/db/schema'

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
  category: z.enum(backlinks.category.enumValues).optional().nullable(),
  price: z
    .union([z.string(), z.number(), z.null()])
    .transform((val) => {
      if (val === null || val === '') return null
      const num = typeof val === 'string' ? parseFloat(val) : val
      return isNaN(num) ? null : num
    })
    .pipe(z.number().min(0, 'Price must be non-negative').nullable())
    .optional(),
  priceType: z.enum(backlinks.priceType.enumValues, {
    message: 'Price type is required',
  }),
  dofollow: z.boolean().default(false),
  account: z.enum(backlinks.account.enumValues, {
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
  category: z.enum(backlinks.category.enumValues).optional(),
  priceType: z.enum(backlinks.priceType.enumValues).optional(),
  dofollow: z.boolean().optional(),
  account: z.enum(backlinks.account.enumValues).optional(),
  sortBy: z
    .enum(['dr', 'price', 'createdAt', 'title', 'traffic', 'failCount'])
    .default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
})

export type BacklinksFiltersValues = z.infer<typeof backlinksFiltersSchema>

// ============================================
// Project Backlinks Filter Schema
// ============================================
export const projectBacklinksFiltersSchema = z.object({
  search: z.string().default(''),
  status: z.enum(projectBacklinks.status.enumValues).optional(),
  category: z.enum(backlinks.category.enumValues).optional(),
  priceType: z.enum(backlinks.priceType.enumValues).optional(),
  dofollow: z.boolean().optional(),
  account: z.enum(backlinks.account.enumValues).optional(),
  sortBy: z
    .enum([
      'dr',
      'price',
      'title',
      'traffic',
      'status',
      'submittedAt',
      'failCount',
    ])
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
  category: z.enum(backlinks.category.enumValues).nullable().optional(),
  price: z.number().min(0).nullable().optional(),
  priceType: z.enum(backlinks.priceType.enumValues),
  dofollow: z.boolean(),
  account: z.enum(backlinks.account.enumValues),
  notes: z.string().nullable().optional(),
})

export const backlinkImportSchema = z.array(backlinkImportItemSchema)

export type BacklinkImportItem = z.infer<typeof backlinkImportItemSchema>
