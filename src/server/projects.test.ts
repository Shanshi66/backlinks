import { env } from 'cloudflare:test'
import { and, asc, eq, sql } from 'drizzle-orm'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { Database } from '@/db'
import { backlinks, createDb, projectBacklinks, projects } from '@/db'

/**
 * Projects CRUD tests
 *
 * These tests verify the database operations for projects management.
 * They run in the Cloudflare Workers runtime using the D1 database.
 */

describe('Projects Database Operations', () => {
  let db: Database

  beforeEach(async () => {
    db = createDb(env.DB)

    // Clean up all tables before each test
    await db.delete(projectBacklinks).execute()
    await db.delete(backlinks).execute()
    await db.delete(projects).execute()
  })

  afterEach(async () => {
    // Clean up after tests
    await db.delete(projectBacklinks).execute()
    await db.delete(backlinks).execute()
    await db.delete(projects).execute()
  })

  describe('Create project', () => {
    it('should create a new project with all fields', async () => {
      const id = crypto.randomUUID()
      const now = new Date().toISOString()

      await db.insert(projects).values({
        id,
        name: 'Test Project',
        domain: 'testproject.com',
        createdAt: now,
        updatedAt: now,
      })

      const result = await db.select().from(projects).where(eq(projects.id, id))

      expect(result).toHaveLength(1)
      expect(result[0]).toMatchObject({
        id,
        name: 'Test Project',
        domain: 'testproject.com',
      })
    })

    it('should create a project with minimal fields', async () => {
      const id = crypto.randomUUID()
      const now = new Date().toISOString()

      await db.insert(projects).values({
        id,
        name: 'Minimal Project',
        createdAt: now,
        updatedAt: now,
      })

      const result = await db.select().from(projects).where(eq(projects.id, id))

      expect(result).toHaveLength(1)
      expect(result[0].domain).toBeNull()
    })

    it('should auto-create project_backlinks for existing backlinks', async () => {
      const now = new Date().toISOString()

      // Create two backlinks first
      const backlink1Id = crypto.randomUUID()
      const backlink2Id = crypto.randomUUID()

      await db.insert(backlinks).values([
        {
          id: backlink1Id,
          url: 'https://site1.com',
          title: 'Site 1',
          priceType: 'Free',
          createdAt: now,
          updatedAt: now,
        },
        {
          id: backlink2Id,
          url: 'https://site2.com',
          title: 'Site 2',
          priceType: 'Free',
          createdAt: now,
          updatedAt: now,
        },
      ])

      // Create a project
      const projectId = crypto.randomUUID()
      await db.insert(projects).values({
        id: projectId,
        name: 'New Project',
        createdAt: now,
        updatedAt: now,
      })

      // Simulate auto-sync: create project_backlinks for all backlinks
      const allBacklinks = await db.select({ id: backlinks.id }).from(backlinks)
      const projectBacklinkRecords = allBacklinks.map((backlink) => ({
        id: crypto.randomUUID(),
        projectId: projectId,
        backlinkId: backlink.id,
        status: 'PENDING' as const,
        createdAt: now,
        updatedAt: now,
      }))

      await db.insert(projectBacklinks).values(projectBacklinkRecords)

      // Verify
      const pbResults = await db
        .select()
        .from(projectBacklinks)
        .where(eq(projectBacklinks.projectId, projectId))

      expect(pbResults).toHaveLength(2)
      expect(pbResults.every((pb) => pb.status === 'PENDING')).toBe(true)
    })
  })

  describe('Read projects', () => {
    it('should list all projects ordered by name', async () => {
      const now = new Date().toISOString()

      await db.insert(projects).values([
        {
          id: crypto.randomUUID(),
          name: 'Zebra Project',
          createdAt: now,
          updatedAt: now,
        },
        {
          id: crypto.randomUUID(),
          name: 'Alpha Project',
          createdAt: now,
          updatedAt: now,
        },
      ])

      const result = await db
        .select()
        .from(projects)
        .orderBy(asc(projects.name))

      expect(result).toHaveLength(2)
      expect(result[0].name).toBe('Alpha Project')
      expect(result[1].name).toBe('Zebra Project')
    })

    it('should get a single project by ID', async () => {
      const id = crypto.randomUUID()
      const now = new Date().toISOString()

      await db.insert(projects).values({
        id,
        name: 'Single Project',
        domain: 'single.com',
        createdAt: now,
        updatedAt: now,
      })

      const result = await db.select().from(projects).where(eq(projects.id, id))

      expect(result).toHaveLength(1)
      expect(result[0].name).toBe('Single Project')
    })
  })

  describe('Update project', () => {
    it('should update project fields', async () => {
      const id = crypto.randomUUID()
      const now = new Date().toISOString()

      await db.insert(projects).values({
        id,
        name: 'Old Name',
        domain: 'old.com',
        createdAt: now,
        updatedAt: now,
      })

      await db
        .update(projects)
        .set({
          name: 'New Name',
          domain: 'new.com',
          updatedAt: new Date().toISOString(),
        })
        .where(eq(projects.id, id))

      const result = await db.select().from(projects).where(eq(projects.id, id))

      expect(result[0]).toMatchObject({
        name: 'New Name',
        domain: 'new.com',
      })
    })
  })

  describe('Delete project', () => {
    it('should delete a project', async () => {
      const id = crypto.randomUUID()
      const now = new Date().toISOString()

      await db.insert(projects).values({
        id,
        name: 'To Delete',
        createdAt: now,
        updatedAt: now,
      })

      await db.delete(projects).where(eq(projects.id, id))

      const result = await db.select().from(projects).where(eq(projects.id, id))

      expect(result).toHaveLength(0)
    })

    it('should cascade delete project_backlinks when project is deleted', async () => {
      const now = new Date().toISOString()
      const projectId = crypto.randomUUID()
      const backlinkId = crypto.randomUUID()

      // Create project
      await db.insert(projects).values({
        id: projectId,
        name: 'Cascade Project',
        createdAt: now,
        updatedAt: now,
      })

      // Create backlink
      await db.insert(backlinks).values({
        id: backlinkId,
        url: 'https://cascade.com',
        title: 'Cascade Test',
        priceType: 'Free',
        createdAt: now,
        updatedAt: now,
      })

      // Create project_backlink association
      await db.insert(projectBacklinks).values({
        id: crypto.randomUUID(),
        projectId,
        backlinkId,
        status: 'PENDING',
        createdAt: now,
        updatedAt: now,
      })

      // Delete project
      await db.delete(projects).where(eq(projects.id, projectId))

      // Verify cascade delete
      const pbResult = await db
        .select()
        .from(projectBacklinks)
        .where(eq(projectBacklinks.projectId, projectId))

      expect(pbResult).toHaveLength(0)
    })
  })

  describe('Project backlinks', () => {
    it('should list project backlinks with backlink details', async () => {
      const now = new Date().toISOString()
      const projectId = crypto.randomUUID()
      const backlinkId = crypto.randomUUID()

      await db.insert(projects).values({
        id: projectId,
        name: 'Test Project',
        createdAt: now,
        updatedAt: now,
      })

      await db.insert(backlinks).values({
        id: backlinkId,
        url: 'https://example.com',
        title: 'Example',
        dr: 50,
        category: 'Dev Tool',
        priceType: 'Free',
        createdAt: now,
        updatedAt: now,
      })

      await db.insert(projectBacklinks).values({
        id: crypto.randomUUID(),
        projectId,
        backlinkId,
        status: 'PENDING',
        createdAt: now,
        updatedAt: now,
      })

      const result = await db
        .select({
          id: projectBacklinks.id,
          status: projectBacklinks.status,
          backlink: {
            id: backlinks.id,
            url: backlinks.url,
            title: backlinks.title,
            dr: backlinks.dr,
            category: backlinks.category,
          },
        })
        .from(projectBacklinks)
        .innerJoin(backlinks, eq(projectBacklinks.backlinkId, backlinks.id))
        .where(eq(projectBacklinks.projectId, projectId))

      expect(result).toHaveLength(1)
      expect(result[0].status).toBe('PENDING')
      expect(result[0].backlink.title).toBe('Example')
    })

    it('should update project backlink status', async () => {
      const now = new Date().toISOString()
      const projectId = crypto.randomUUID()
      const backlinkId = crypto.randomUUID()

      await db.insert(projects).values({
        id: projectId,
        name: 'Test Project',
        createdAt: now,
        updatedAt: now,
      })

      await db.insert(backlinks).values({
        id: backlinkId,
        url: 'https://example.com',
        title: 'Example',
        priceType: 'Free',
        createdAt: now,
        updatedAt: now,
      })

      await db.insert(projectBacklinks).values({
        id: crypto.randomUUID(),
        projectId,
        backlinkId,
        status: 'PENDING',
        createdAt: now,
        updatedAt: now,
      })

      // Update status to SUBMITTED
      await db
        .update(projectBacklinks)
        .set({
          status: 'SUBMITTED',
          submittedAt: now,
          submittedUrl: 'https://submitted-proof.com',
          updatedAt: now,
        })
        .where(
          and(
            eq(projectBacklinks.projectId, projectId),
            eq(projectBacklinks.backlinkId, backlinkId),
          ),
        )

      const result = await db
        .select()
        .from(projectBacklinks)
        .where(
          and(
            eq(projectBacklinks.projectId, projectId),
            eq(projectBacklinks.backlinkId, backlinkId),
          ),
        )

      expect(result[0].status).toBe('SUBMITTED')
      expect(result[0].submittedUrl).toBe('https://submitted-proof.com')
    })
  })

  describe('Project statistics', () => {
    it('should calculate project backlink statistics', async () => {
      const now = new Date().toISOString()
      const projectId = crypto.randomUUID()

      await db.insert(projects).values({
        id: projectId,
        name: 'Stats Project',
        createdAt: now,
        updatedAt: now,
      })

      // Create backlinks
      const backlinkIds = [
        crypto.randomUUID(),
        crypto.randomUUID(),
        crypto.randomUUID(),
        crypto.randomUUID(),
      ]

      for (const blId of backlinkIds) {
        await db.insert(backlinks).values({
          id: blId,
          url: `https://${blId}.com`,
          title: `Site ${blId}`,
          priceType: 'Free',
          createdAt: now,
          updatedAt: now,
        })
      }

      // Create project_backlinks with different statuses
      const statuses: Array<'PENDING' | 'SUBMITTED' | 'SKIPPED'> = [
        'PENDING',
        'PENDING',
        'SUBMITTED',
        'SKIPPED',
      ]

      for (let i = 0; i < backlinkIds.length; i++) {
        await db.insert(projectBacklinks).values({
          id: crypto.randomUUID(),
          projectId,
          backlinkId: backlinkIds[i],
          status: statuses[i],
          createdAt: now,
          updatedAt: now,
        })
      }

      // Calculate stats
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
        submitted: 0,
        skipped: 0,
      }

      for (const row of result) {
        const count = row.count
        stats.total += count
        if (row.status === 'PENDING') {
          stats.pending = count
        } else if (row.status === 'SUBMITTED') {
          stats.submitted = count
        } else {
          stats.skipped = count
        }
      }

      expect(stats.total).toBe(4)
      expect(stats.pending).toBe(2)
      expect(stats.submitted).toBe(1)
      expect(stats.skipped).toBe(1)
    })
  })

  describe('Count operations', () => {
    it('should count backlinks in a project', async () => {
      const now = new Date().toISOString()
      const projectId = crypto.randomUUID()

      await db.insert(projects).values({
        id: projectId,
        name: 'Count Project',
        createdAt: now,
        updatedAt: now,
      })

      // Create 3 backlinks
      const backlinkIds = [
        crypto.randomUUID(),
        crypto.randomUUID(),
        crypto.randomUUID(),
      ]

      for (const blId of backlinkIds) {
        await db.insert(backlinks).values({
          id: blId,
          url: `https://${blId}.com`,
          title: `Site ${blId}`,
          priceType: 'Free',
          createdAt: now,
          updatedAt: now,
        })

        await db.insert(projectBacklinks).values({
          id: crypto.randomUUID(),
          projectId,
          backlinkId: blId,
          status: 'PENDING',
          createdAt: now,
          updatedAt: now,
        })
      }

      const result = await db
        .select({ count: sql<number>`count(*)` })
        .from(projectBacklinks)
        .where(eq(projectBacklinks.projectId, projectId))

      expect(result[0]?.count).toBe(3)
    })
  })
})
