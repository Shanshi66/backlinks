import { createServerFn } from '@tanstack/react-start'
import { and, asc, desc, eq, inArray, like, or, sql } from 'drizzle-orm'
import { env } from 'cloudflare:workers'
import type {
  Account,
  Category,
  PriceType,
  ProjectBacklinksSortBy,
  SortOrder,
  Status,
} from '@/types'
import type { Database } from '@/db'
import { backlinks, createDb, projectBacklinks, projects } from '@/db'
import { authMiddleware } from '@/lib/middleware'

// ============================================
// Type Definitions
// ============================================

export type ProjectInput = {
  name: string
  domain?: string | null
}

export type ProjectBacklinksListParams = {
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

export type UpdateStatusInput = {
  projectId: string
  backlinkId: string
  status: Status
  submittedUrl?: string | null
}

// ============================================
// Pure Handler Functions (Testable)
// ============================================

export async function listProjects(db: Database) {
  return db.select().from(projects).orderBy(asc(projects.name))
}

export async function getProject(db: Database, id: string) {
  const result = await db.select().from(projects).where(eq(projects.id, id))

  if (result.length === 0) {
    throw new Error('Project not found')
  }

  return result[0]
}

export async function createProject(db: Database, data: ProjectInput) {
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
}

export async function updateProject(
  db: Database,
  data: { id: string } & ProjectInput,
) {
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
}

export async function deleteProject(db: Database, id: string) {
  // The projectBacklinks records will be auto-deleted due to ON DELETE CASCADE
  await db.delete(projects).where(eq(projects.id, id))
  return { success: true }
}

export async function getProjectBacklinkCount(db: Database, id: string) {
  const result = await db
    .select({ count: sql<number>`count(*)` })
    .from(projectBacklinks)
    .where(eq(projectBacklinks.projectId, id))

  return result[0]?.count ?? 0
}

export async function listProjectBacklinks(
  db: Database,
  data: ProjectBacklinksListParams,
) {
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
    failCount: backlinks.failCount,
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
        failCount: backlinks.failCount,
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
}

export async function getProjectStats(db: Database, projectId: string) {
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
    failed: 0,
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
    } else if (row.status === 'SKIPPED') {
      stats.skipped = count
    } else {
      stats.failed = count
    }
  }

  return stats
}

export async function updateProjectBacklinkStatus(
  db: Database,
  data: UpdateStatusInput,
) {
  const { projectId, backlinkId, status, submittedUrl } = data
  const now = new Date().toISOString()

  // 先查询当前状态，用于判断是否需要调整 fail_count
  const currentResult = await db
    .select({ status: projectBacklinks.status })
    .from(projectBacklinks)
    .where(
      and(
        eq(projectBacklinks.projectId, projectId),
        eq(projectBacklinks.backlinkId, backlinkId),
      ),
    )
  const currentStatus = currentResult[0]?.status

  const shouldRecordSubmission = status === 'WAITING' || status === 'SUBMITTED'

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

  // 当状态变为 FAILED 时，增加 backlinks 表的 fail_count
  if (status === 'FAILED') {
    await db
      .update(backlinks)
      .set({
        failCount: sql`${backlinks.failCount} + 1`,
        updatedAt: now,
      })
      .where(eq(backlinks.id, backlinkId))
  }

  // 当从 FAILED 状态 revert 回 PENDING 时，减少 fail_count
  if (currentStatus === 'FAILED' && status === 'PENDING') {
    await db
      .update(backlinks)
      .set({
        failCount: sql`MAX(0, ${backlinks.failCount} - 1)`,
        updatedAt: now,
      })
      .where(eq(backlinks.id, backlinkId))
  }

  return { success: true }
}

// ============================================
// Server Functions (Thin wrappers with auth)
// ============================================

export const listProjectsFn = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .handler(async () => {
    return listProjects(createDb(env.DB))
  })

export const getProjectFn = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .inputValidator((id: string) => id)
  .handler(async ({ data: id }) => {
    return getProject(createDb(env.DB), id)
  })

export const createProjectFn = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .inputValidator((input: ProjectInput) => input)
  .handler(async ({ data }) => {
    return createProject(createDb(env.DB), data)
  })

export const updateProjectFn = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .inputValidator((input: { id: string } & ProjectInput) => input)
  .handler(async ({ data }) => {
    return updateProject(createDb(env.DB), data)
  })

export const deleteProjectFn = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .inputValidator((id: string) => id)
  .handler(async ({ data: id }) => {
    return deleteProject(createDb(env.DB), id)
  })

export const getProjectBacklinkCountFn = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .inputValidator((id: string) => id)
  .handler(async ({ data: id }) => {
    return getProjectBacklinkCount(createDb(env.DB), id)
  })

export const listProjectBacklinksFn = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .inputValidator((params: ProjectBacklinksListParams) => params)
  .handler(async ({ data }) => {
    return listProjectBacklinks(createDb(env.DB), data)
  })

export const getProjectStatsFn = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .inputValidator((projectId: string) => projectId)
  .handler(async ({ data: projectId }) => {
    return getProjectStats(createDb(env.DB), projectId)
  })

export const updateProjectBacklinkStatusFn = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .inputValidator((input: UpdateStatusInput) => input)
  .handler(async ({ data }) => {
    return updateProjectBacklinkStatus(createDb(env.DB), data)
  })
