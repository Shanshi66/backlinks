import { createServerFn } from '@tanstack/react-start'
import {
  and,
  asc,
  desc,
  eq,
  gte,
  inArray,
  like,
  lte,
  or,
  sql,
} from 'drizzle-orm'
import { env } from 'cloudflare:workers'
import type {
  Account,
  BacklinksSortBy,
  Category,
  PriceType,
  SortOrder,
} from '@/types'
import type { Database } from '@/db'
import { backlinks, createDb, projectBacklinks, projects } from '@/db'
import { useAppSession } from '@/lib/session'

// Auth middleware helper
async function requireAuth() {
  const session = await useAppSession()
  if (!session.data.isAuthenticated) {
    throw new Error('Unauthorized')
  }
  return session.data
}

// ============================================
// Type Definitions
// ============================================

export type BacklinksListParams = {
  page?: number
  limit?: number
  search?: string
  category?: Category
  categories?: Array<Category>
  priceType?: PriceType
  priceTypes?: Array<PriceType>
  dofollow?: boolean
  account?: Account
  accounts?: Array<Account>
  drMin?: number
  drMax?: number
  priceMin?: number
  priceMax?: number
  sortBy?: BacklinksSortBy
  sortOrder?: SortOrder
}

export type BacklinkInput = {
  url: string
  title: string
  dr?: number | null
  traffic?: number | null
  category?: Category | null
  price?: number | null
  priceType: PriceType
  dofollow: boolean
  account: Account
  notes?: string | null
}

// ============================================
// Pure Handler Functions (Testable)
// ============================================

export async function listBacklinks(db: Database, data: BacklinksListParams) {
  const {
    page = 1,
    limit = 20,
    search,
    category,
    categories,
    priceType,
    priceTypes,
    dofollow,
    account,
    accounts,
    drMin,
    drMax,
    priceMin,
    priceMax,
    sortBy = 'createdAt',
    sortOrder = 'desc',
  } = data

  const offset = (page - 1) * limit

  // Build where conditions
  const conditions = []

  if (search) {
    conditions.push(
      or(
        like(backlinks.url, `%${search}%`),
        like(backlinks.title, `%${search}%`),
      ),
    )
  }

  if (categories && categories.length > 0) {
    conditions.push(inArray(backlinks.category, categories))
  } else if (category) {
    conditions.push(eq(backlinks.category, category))
  }

  if (priceTypes && priceTypes.length > 0) {
    conditions.push(inArray(backlinks.priceType, priceTypes))
  } else if (priceType) {
    conditions.push(eq(backlinks.priceType, priceType))
  }

  if (dofollow !== undefined) {
    conditions.push(eq(backlinks.dofollow, dofollow ? 1 : 0))
  }

  if (accounts && accounts.length > 0) {
    conditions.push(inArray(backlinks.account, accounts))
  } else if (account) {
    conditions.push(eq(backlinks.account, account))
  }

  if (drMin !== undefined) {
    conditions.push(gte(backlinks.dr, drMin))
  }

  if (drMax !== undefined) {
    conditions.push(lte(backlinks.dr, drMax))
  }

  if (priceMin !== undefined) {
    conditions.push(gte(backlinks.price, priceMin))
  }

  if (priceMax !== undefined) {
    conditions.push(lte(backlinks.price, priceMax))
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined

  // Build order by
  const sortColumn = {
    dr: backlinks.dr,
    price: backlinks.price,
    createdAt: backlinks.createdAt,
    title: backlinks.title,
    traffic: backlinks.traffic,
  }[sortBy]

  const orderFn = sortOrder === 'asc' ? asc : desc

  // Get total count
  const countResult = await db
    .select({ count: sql<number>`count(*)` })
    .from(backlinks)
    .where(whereClause)

  const total = countResult[0]?.count ?? 0

  // Get paginated results
  const items = await db
    .select()
    .from(backlinks)
    .where(whereClause)
    .orderBy(orderFn(sortColumn))
    .limit(limit)
    .offset(offset)

  return {
    items,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  }
}

export async function getBacklink(db: Database, id: string) {
  const result = await db.select().from(backlinks).where(eq(backlinks.id, id))

  if (result.length === 0) {
    throw new Error('Backlink not found')
  }

  return result[0]
}

export async function createBacklink(db: Database, data: BacklinkInput) {
  const id = crypto.randomUUID()
  const now = new Date().toISOString()

  // Insert the backlink
  await db.insert(backlinks).values({
    id,
    url: data.url,
    title: data.title,
    dr: data.dr ?? null,
    traffic: data.traffic ?? 0,
    category: data.category ?? null,
    price: data.price ?? null,
    priceType: data.priceType,
    dofollow: data.dofollow ? 1 : 0,
    account: data.account,
    notes: data.notes ?? null,
    createdAt: now,
    updatedAt: now,
  })

  // Auto-sync: Create project_backlinks records for all existing projects
  const allProjects = await db.select({ id: projects.id }).from(projects)

  if (allProjects.length > 0) {
    const projectBacklinkRecords = allProjects.map((project) => ({
      id: crypto.randomUUID(),
      projectId: project.id,
      backlinkId: id,
      status: 'PENDING' as const,
      createdAt: now,
      updatedAt: now,
    }))

    await db.insert(projectBacklinks).values(projectBacklinkRecords)
  }

  return { id }
}

export async function updateBacklink(
  db: Database,
  data: { id: string } & BacklinkInput,
) {
  const { id, ...updateData } = data

  await db
    .update(backlinks)
    .set({
      url: updateData.url,
      title: updateData.title,
      dr: updateData.dr ?? null,
      traffic: updateData.traffic ?? 0,
      category: updateData.category ?? null,
      price: updateData.price ?? null,
      priceType: updateData.priceType,
      dofollow: updateData.dofollow ? 1 : 0,
      account: updateData.account,
      notes: updateData.notes ?? null,
      updatedAt: new Date().toISOString(),
    })
    .where(eq(backlinks.id, id))

  return { success: true }
}

export async function deleteBacklink(db: Database, id: string) {
  // The projectBacklinks records will be auto-deleted due to ON DELETE CASCADE
  await db.delete(backlinks).where(eq(backlinks.id, id))
  return { success: true }
}

export async function getBacklinkProjectCount(db: Database, id: string) {
  const result = await db
    .select({ count: sql<number>`count(*)` })
    .from(projectBacklinks)
    .where(eq(projectBacklinks.backlinkId, id))

  return result[0]?.count ?? 0
}

export async function exportBacklinks(db: Database) {
  const items = await db.select().from(backlinks).orderBy(asc(backlinks.title))

  // Transform to export format (exclude internal fields)
  return items.map((item) => ({
    url: item.url,
    title: item.title,
    dr: item.dr,
    traffic: item.traffic,
    category: item.category,
    price: item.price,
    priceType: item.priceType,
    dofollow: item.dofollow === 1,
    account: item.account,
    notes: item.notes,
  }))
}

export async function importBacklinks(
  db: Database,
  data: { backlinks: Array<BacklinkInput> },
) {
  const now = new Date().toISOString()

  // Get all projects for auto-sync
  const allProjects = await db.select({ id: projects.id }).from(projects)

  // Get all existing URLs for deduplication
  const existingUrls = new Set(
    (await db.select({ url: backlinks.url }).from(backlinks)).map((b) => b.url),
  )

  const results = {
    success: 0,
    skipped: 0,
    failed: 0,
    errors: [] as Array<string>,
  }

  for (const item of data.backlinks) {
    // Skip if URL already exists
    if (existingUrls.has(item.url)) {
      results.skipped++
      continue
    }

    try {
      const id = crypto.randomUUID()

      // Insert the backlink
      await db.insert(backlinks).values({
        id,
        url: item.url,
        title: item.title,
        dr: item.dr ?? null,
        traffic: item.traffic ?? 0,
        category: item.category ?? null,
        price: item.price ?? null,
        priceType: item.priceType,
        dofollow: item.dofollow ? 1 : 0,
        account: item.account,
        notes: item.notes ?? null,
        createdAt: now,
        updatedAt: now,
      })

      // Add to existing URLs set to handle duplicates within the same import
      existingUrls.add(item.url)

      // Auto-sync: Create project_backlinks records for all existing projects
      if (allProjects.length > 0) {
        const projectBacklinkRecords = allProjects.map((project) => ({
          id: crypto.randomUUID(),
          projectId: project.id,
          backlinkId: id,
          status: 'PENDING' as const,
          createdAt: now,
          updatedAt: now,
        }))

        await db.insert(projectBacklinks).values(projectBacklinkRecords)
      }

      results.success++
    } catch (error) {
      results.failed++
      results.errors.push(
        `Failed to import "${item.title}": ${error instanceof Error ? error.message : 'Unknown error'}`,
      )
    }
  }

  return results
}

// ============================================
// Server Functions (Thin wrappers with auth)
// ============================================

export const listBacklinksFn = createServerFn({ method: 'GET' })
  .inputValidator((params: BacklinksListParams) => params)
  .handler(async ({ data }) => {
    await requireAuth()
    return listBacklinks(createDb(env.DB), data)
  })

export const getBacklinkFn = createServerFn({ method: 'GET' })
  .inputValidator((id: string) => id)
  .handler(async ({ data: id }) => {
    await requireAuth()
    return getBacklink(createDb(env.DB), id)
  })

export const createBacklinkFn = createServerFn({ method: 'POST' })
  .inputValidator((input: BacklinkInput) => input)
  .handler(async ({ data }) => {
    await requireAuth()
    return createBacklink(createDb(env.DB), data)
  })

export const updateBacklinkFn = createServerFn({ method: 'POST' })
  .inputValidator((input: { id: string } & BacklinkInput) => input)
  .handler(async ({ data }) => {
    await requireAuth()
    return updateBacklink(createDb(env.DB), data)
  })

export const deleteBacklinkFn = createServerFn({ method: 'POST' })
  .inputValidator((id: string) => id)
  .handler(async ({ data: id }) => {
    await requireAuth()
    return deleteBacklink(createDb(env.DB), id)
  })

export const getBacklinkProjectCountFn = createServerFn({ method: 'GET' })
  .inputValidator((id: string) => id)
  .handler(async ({ data: id }) => {
    await requireAuth()
    return getBacklinkProjectCount(createDb(env.DB), id)
  })

export const exportBacklinksFn = createServerFn({ method: 'GET' }).handler(
  async () => {
    await requireAuth()
    return exportBacklinks(createDb(env.DB))
  },
)

export const importBacklinksFn = createServerFn({ method: 'POST' })
  .inputValidator((input: { backlinks: Array<BacklinkInput> }) => input)
  .handler(async ({ data }) => {
    await requireAuth()
    return importBacklinks(createDb(env.DB), data)
  })
