import { createServerFn } from '@tanstack/react-start'
import { env } from 'cloudflare:workers'
import { and, asc, desc, eq, inArray, like, or, sql } from 'drizzle-orm'
import type {
  Account,
  Category,
  PriceType,
  ProjectBacklinksSortBy,
  SortOrder,
  Status,
} from '@/types'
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

// Type for project input
type ProjectInput = {
  name: string
  domain?: string | null
}

// List all projects
export const listProjectsFn = createServerFn({ method: 'GET' }).handler(
  async () => {
    await requireAuth()

    const db = createDb(env.DB)

    const items = await db.select().from(projects).orderBy(asc(projects.name))

    return items
  },
)

// Get a single project by ID
export const getProjectFn = createServerFn({ method: 'GET' })
  .inputValidator((id: string) => id)
  .handler(async ({ data: id }) => {
    await requireAuth()

    const db = createDb(env.DB)

    const result = await db.select().from(projects).where(eq(projects.id, id))

    if (result.length === 0) {
      throw new Error('Project not found')
    }

    return result[0]
  })

// Create a new project
export const createProjectFn = createServerFn({ method: 'POST' })
  .inputValidator((input: ProjectInput) => input)
  .handler(async ({ data }) => {
    await requireAuth()

    const db = createDb(env.DB)
    const id = crypto.randomUUID()
    const now = new Date().toISOString()

    // Insert the project
    await db.insert(projects).values({
      id,
      name: data.name,
      domain: data.domain ?? null,
      createdAt: now,
      updatedAt: now,
    })

    // Auto-sync: Create project_backlinks records for all existing backlinks
    const allBacklinks = await db.select({ id: backlinks.id }).from(backlinks)

    if (allBacklinks.length > 0) {
      const projectBacklinkRecords = allBacklinks.map((backlink) => ({
        id: crypto.randomUUID(),
        projectId: id,
        backlinkId: backlink.id,
        status: 'PENDING' as const,
        createdAt: now,
        updatedAt: now,
      }))

      await db.insert(projectBacklinks).values(projectBacklinkRecords)
    }

    return { id }
  })

// Update a project
export const updateProjectFn = createServerFn({ method: 'POST' })
  .inputValidator((input: { id: string } & ProjectInput) => input)
  .handler(async ({ data }) => {
    await requireAuth()

    const db = createDb(env.DB)
    const { id, ...updateData } = data

    await db
      .update(projects)
      .set({
        name: updateData.name,
        domain: updateData.domain ?? null,
        updatedAt: new Date().toISOString(),
      })
      .where(eq(projects.id, id))

    return { success: true }
  })

// Delete a project
export const deleteProjectFn = createServerFn({ method: 'POST' })
  .inputValidator((id: string) => id)
  .handler(async ({ data: id }) => {
    await requireAuth()

    const db = createDb(env.DB)

    // The projectBacklinks records will be auto-deleted due to ON DELETE CASCADE
    await db.delete(projects).where(eq(projects.id, id))

    return { success: true }
  })

// Get count of backlinks in a project (for delete warning)
export const getProjectBacklinkCountFn = createServerFn({ method: 'GET' })
  .inputValidator((id: string) => id)
  .handler(async ({ data: id }) => {
    await requireAuth()

    const db = createDb(env.DB)

    const result = await db
      .select({ count: sql<number>`count(*)` })
      .from(projectBacklinks)
      .where(eq(projectBacklinks.projectId, id))

    return result[0]?.count ?? 0
  })

// ============================================
// Phase 5: Project Backlinks API
// ============================================

// Type for project backlinks list params
type ProjectBacklinksListParams = {
  projectId: string
  page?: number
  limit?: number
  search?: string
  status?: Array<Status>
  category?: Array<Category>
  priceType?: Array<PriceType>
  dofollow?: Array<boolean>
  account?: Array<Account>
  sortBy?: ProjectBacklinksSortBy
  sortOrder?: SortOrder
}

// List project backlinks with filters and pagination
export const listProjectBacklinksFn = createServerFn({ method: 'GET' })
  .inputValidator((params: ProjectBacklinksListParams) => params)
  .handler(async ({ data }) => {
    await requireAuth()

    const db = createDb(env.DB)
    const {
      projectId,
      page = 1,
      limit = 20,
      search,
      status,
      category,
      priceType,
      dofollow,
      account,
      sortBy = 'title',
      sortOrder = 'asc',
    } = data

    const offset = (page - 1) * limit

    // Build where conditions
    const conditions = [eq(projectBacklinks.projectId, projectId)]

    if (search) {
      conditions.push(
        or(
          like(backlinks.url, `%${search}%`),
          like(backlinks.title, `%${search}%`),
        )!,
      )
    }

    if (status && status.length > 0) {
      conditions.push(inArray(projectBacklinks.status, status))
    }

    if (category && category.length > 0) {
      conditions.push(inArray(backlinks.category, category))
    }

    if (priceType && priceType.length > 0) {
      conditions.push(inArray(backlinks.priceType, priceType))
    }

    if (dofollow && dofollow.length > 0) {
      const dofollowValues = dofollow.map((d) => (d ? 1 : 0))
      conditions.push(inArray(backlinks.dofollow, dofollowValues))
    }

    if (account && account.length > 0) {
      conditions.push(inArray(backlinks.account, account))
    }

    const whereClause = and(...conditions)

    // Build order by
    const sortColumn = {
      dr: backlinks.dr,
      price: backlinks.price,
      title: backlinks.title,
      traffic: backlinks.traffic,
      status: projectBacklinks.status,
      submittedAt: projectBacklinks.submittedAt,
    }[sortBy]

    const orderFn = sortOrder === 'asc' ? asc : desc

    // Get total count
    const countResult = await db
      .select({ count: sql<number>`count(*)` })
      .from(projectBacklinks)
      .innerJoin(backlinks, eq(projectBacklinks.backlinkId, backlinks.id))
      .where(whereClause)

    const total = countResult[0]?.count ?? 0

    // Get paginated results with backlink details
    const items = await db
      .select({
        id: projectBacklinks.id,
        projectId: projectBacklinks.projectId,
        backlinkId: projectBacklinks.backlinkId,
        status: projectBacklinks.status,
        submittedAt: projectBacklinks.submittedAt,
        submittedUrl: projectBacklinks.submittedUrl,
        notes: projectBacklinks.notes,
        createdAt: projectBacklinks.createdAt,
        updatedAt: projectBacklinks.updatedAt,
        backlink: {
          id: backlinks.id,
          url: backlinks.url,
          title: backlinks.title,
          dr: backlinks.dr,
          traffic: backlinks.traffic,
          category: backlinks.category,
          price: backlinks.price,
          priceType: backlinks.priceType,
          dofollow: backlinks.dofollow,
          account: backlinks.account,
        },
      })
      .from(projectBacklinks)
      .innerJoin(backlinks, eq(projectBacklinks.backlinkId, backlinks.id))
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
  })

// Get project statistics
export const getProjectStatsFn = createServerFn({ method: 'GET' })
  .inputValidator((projectId: string) => projectId)
  .handler(async ({ data: projectId }) => {
    await requireAuth()

    const db = createDb(env.DB)

    const result = await db
      .select({
        status: projectBacklinks.status,
        count: sql<number>`count(*)`,
      })
      .from(projectBacklinks)
      .where(eq(projectBacklinks.projectId, projectId))
      .groupBy(projectBacklinks.status)

    const stats = {
      total: 0,
      pending: 0,
      waiting: 0,
      submitted: 0,
      skipped: 0,
    }

    for (const row of result) {
      const count = row.count
      stats.total += count
      if (row.status === 'PENDING') {
        stats.pending = count
      } else if (row.status === 'WAITING') {
        stats.waiting = count
      } else if (row.status === 'SUBMITTED') {
        stats.submitted = count
      } else {
        stats.skipped = count
      }
    }

    return stats
  })

// Type for status update
type UpdateStatusInput = {
  projectId: string
  backlinkId: string
  status: Status
  submittedUrl?: string | null
}

// Update project backlink status
export const updateProjectBacklinkStatusFn = createServerFn({ method: 'POST' })
  .inputValidator((input: UpdateStatusInput) => input)
  .handler(async ({ data }) => {
    await requireAuth()

    const db = createDb(env.DB)
    const { projectId, backlinkId, status, submittedUrl } = data
    const now = new Date().toISOString()

    const shouldRecordSubmission =
      status === 'WAITING' || status === 'SUBMITTED'

    await db
      .update(projectBacklinks)
      .set({
        status,
        submittedAt: shouldRecordSubmission ? now : null,
        submittedUrl: shouldRecordSubmission ? (submittedUrl ?? null) : null,
        updatedAt: now,
      })
      .where(
        and(
          eq(projectBacklinks.projectId, projectId),
          eq(projectBacklinks.backlinkId, backlinkId),
        ),
      )

    return { success: true }
  })
