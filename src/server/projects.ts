import { createServerFn } from '@tanstack/react-start'
import { env } from 'cloudflare:workers'
import { asc, eq, sql } from 'drizzle-orm'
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

    const items = await db
      .select()
      .from(projects)
      .orderBy(asc(projects.name))

    return items
  },
)

// Get a single project by ID
export const getProjectFn = createServerFn({ method: 'GET' })
  .inputValidator((id: string) => id)
  .handler(async ({ data: id }) => {
    await requireAuth()

    const db = createDb(env.DB)

    const result = await db
      .select()
      .from(projects)
      .where(eq(projects.id, id))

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
