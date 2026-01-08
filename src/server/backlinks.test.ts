import { env } from 'cloudflare:test'
import { eq, sql } from 'drizzle-orm'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { Database } from '@/db'
import { backlinks, createDb, projectBacklinks, projects } from '@/db'

/**
 * Backlinks CRUD tests
 *
 * These tests verify the database operations for backlinks management.
 * They run in the Cloudflare Workers runtime using the D1 database.
 */

describe('Backlinks Database Operations', () => {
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

  describe('Create backlink', () => {
    it('should create a new backlink with all fields', async () => {
      const id = crypto.randomUUID()
      const now = new Date().toISOString()

      await db.insert(backlinks).values({
        id,
        url: 'https://example.com',
        title: 'Example Site',
        dr: 50,
        category: 'Dev Tool',
        price: 99.99,
        priceType: 'Paid',
        notes: 'Test notes',
        createdAt: now,
        updatedAt: now,
      })

      const result = await db
        .select()
        .from(backlinks)
        .where(eq(backlinks.id, id))

      expect(result).toHaveLength(1)
      expect(result[0]).toMatchObject({
        id,
        url: 'https://example.com',
        title: 'Example Site',
        dr: 50,
        category: 'Dev Tool',
        price: 99.99,
        notes: 'Test notes',
      })
    })

    it('should create a backlink with minimal fields', async () => {
      const id = crypto.randomUUID()
      const now = new Date().toISOString()

      await db.insert(backlinks).values({
        id,
        url: 'https://minimal.com',
        title: 'Minimal',
        priceType: 'Free',
        createdAt: now,
        updatedAt: now,
      })

      const result = await db
        .select()
        .from(backlinks)
        .where(eq(backlinks.id, id))

      expect(result).toHaveLength(1)
      expect(result[0].dr).toBeNull()
      expect(result[0].category).toBeNull()
      expect(result[0].price).toBeNull()
    })

    it('should auto-create project_backlinks for existing projects', async () => {
      // Create two projects first
      const project1Id = crypto.randomUUID()
      const project2Id = crypto.randomUUID()
      const now = new Date().toISOString()

      await db.insert(projects).values([
        { id: project1Id, name: 'Project 1', createdAt: now, updatedAt: now },
        { id: project2Id, name: 'Project 2', createdAt: now, updatedAt: now },
      ])

      // Create a backlink
      const backlinkId = crypto.randomUUID()
      await db.insert(backlinks).values({
        id: backlinkId,
        url: 'https://example.com',
        title: 'Example',
        priceType: 'Free',
        createdAt: now,
        updatedAt: now,
      })

      // Simulate auto-sync: create project_backlinks for all projects
      const allProjects = await db.select({ id: projects.id }).from(projects)
      const projectBacklinkRecords = allProjects.map((project) => ({
        id: crypto.randomUUID(),
        projectId: project.id,
        backlinkId: backlinkId,
        status: 'PENDING' as const,
        createdAt: now,
        updatedAt: now,
      }))

      await db.insert(projectBacklinks).values(projectBacklinkRecords)

      // Verify
      const pbResults = await db
        .select()
        .from(projectBacklinks)
        .where(eq(projectBacklinks.backlinkId, backlinkId))

      expect(pbResults).toHaveLength(2)
      expect(pbResults.every((pb) => pb.status === 'PENDING')).toBe(true)
    })
  })

  describe('Read backlinks', () => {
    it('should list all backlinks', async () => {
      const now = new Date().toISOString()

      await db.insert(backlinks).values([
        {
          id: crypto.randomUUID(),
          url: 'https://site1.com',
          title: 'Site 1',
          priceType: 'Free',
          createdAt: now,
          updatedAt: now,
        },
        {
          id: crypto.randomUUID(),
          url: 'https://site2.com',
          title: 'Site 2',
          priceType: 'Free',
          createdAt: now,
          updatedAt: now,
        },
      ])

      const result = await db.select().from(backlinks)

      expect(result).toHaveLength(2)
    })

    it('should get a single backlink by ID', async () => {
      const id = crypto.randomUUID()
      const now = new Date().toISOString()

      await db.insert(backlinks).values({
        id,
        url: 'https://single.com',
        title: 'Single Site',
        priceType: 'Free',
        createdAt: now,
        updatedAt: now,
      })

      const result = await db
        .select()
        .from(backlinks)
        .where(eq(backlinks.id, id))

      expect(result).toHaveLength(1)
      expect(result[0].title).toBe('Single Site')
    })

    it('should filter by category', async () => {
      const now = new Date().toISOString()

      await db.insert(backlinks).values([
        {
          id: crypto.randomUUID(),
          url: 'https://tech1.com',
          title: 'Tech 1',
          category: 'Dev Tool',
          priceType: 'Free',
          createdAt: now,
          updatedAt: now,
        },
        {
          id: crypto.randomUUID(),
          url: 'https://finance1.com',
          title: 'Finance 1',
          category: 'AI Tool',
          priceType: 'Free',
          createdAt: now,
          updatedAt: now,
        },
      ])

      const result = await db
        .select()
        .from(backlinks)
        .where(eq(backlinks.category, 'Dev Tool'))

      expect(result).toHaveLength(1)
      expect(result[0].title).toBe('Tech 1')
    })

    it('should get distinct categories', async () => {
      const now = new Date().toISOString()

      await db.insert(backlinks).values([
        {
          id: crypto.randomUUID(),
          url: 'https://tech1.com',
          title: 'Tech 1',
          category: 'Dev Tool',
          priceType: 'Free',
          createdAt: now,
          updatedAt: now,
        },
        {
          id: crypto.randomUUID(),
          url: 'https://tech2.com',
          title: 'Tech 2',
          category: 'Dev Tool',
          priceType: 'Free',
          createdAt: now,
          updatedAt: now,
        },
        {
          id: crypto.randomUUID(),
          url: 'https://finance1.com',
          title: 'Finance 1',
          category: 'AI Tool',
          priceType: 'Free',
          createdAt: now,
          updatedAt: now,
        },
      ])

      const result = await db
        .selectDistinct({ category: backlinks.category })
        .from(backlinks)
        .where(
          sql`${backlinks.category} IS NOT NULL AND ${backlinks.category} != ''`,
        )

      const categories = result.map((r) => r.category).filter(Boolean)

      expect(categories).toHaveLength(2)
      expect(categories).toContain('Dev Tool')
      expect(categories).toContain('AI Tool')
    })
  })

  describe('Update backlink', () => {
    it('should update backlink fields', async () => {
      const id = crypto.randomUUID()
      const now = new Date().toISOString()

      await db.insert(backlinks).values({
        id,
        url: 'https://old.com',
        title: 'Old Title',
        dr: 30,
        priceType: 'Free',
        createdAt: now,
        updatedAt: now,
      })

      await db
        .update(backlinks)
        .set({
          url: 'https://new.com',
          title: 'New Title',
          dr: 70,
          updatedAt: new Date().toISOString(),
        })
        .where(eq(backlinks.id, id))

      const result = await db
        .select()
        .from(backlinks)
        .where(eq(backlinks.id, id))

      expect(result[0]).toMatchObject({
        url: 'https://new.com',
        title: 'New Title',
        dr: 70,
      })
    })
  })

  describe('Delete backlink', () => {
    it('should delete a backlink', async () => {
      const id = crypto.randomUUID()
      const now = new Date().toISOString()

      await db.insert(backlinks).values({
        id,
        url: 'https://delete.com',
        title: 'To Delete',
        priceType: 'Free',
        createdAt: now,
        updatedAt: now,
      })

      await db.delete(backlinks).where(eq(backlinks.id, id))

      const result = await db
        .select()
        .from(backlinks)
        .where(eq(backlinks.id, id))

      expect(result).toHaveLength(0)
    })

    it('should cascade delete project_backlinks when backlink is deleted', async () => {
      const now = new Date().toISOString()
      const projectId = crypto.randomUUID()
      const backlinkId = crypto.randomUUID()

      // Create project
      await db.insert(projects).values({
        id: projectId,
        name: 'Test Project',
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

      // Delete backlink
      await db.delete(backlinks).where(eq(backlinks.id, backlinkId))

      // Verify cascade delete
      const pbResult = await db
        .select()
        .from(projectBacklinks)
        .where(eq(projectBacklinks.backlinkId, backlinkId))

      expect(pbResult).toHaveLength(0)
    })
  })

  describe('Count operations', () => {
    it('should count projects affected by a backlink', async () => {
      const now = new Date().toISOString()
      const backlinkId = crypto.randomUUID()

      // Create backlink
      await db.insert(backlinks).values({
        id: backlinkId,
        url: 'https://count.com',
        title: 'Count Test',
        priceType: 'Free',
        createdAt: now,
        updatedAt: now,
      })

      // Create 3 projects
      const projectIds = [
        crypto.randomUUID(),
        crypto.randomUUID(),
        crypto.randomUUID(),
      ]
      for (const pid of projectIds) {
        await db.insert(projects).values({
          id: pid,
          name: `Project ${pid}`,
          createdAt: now,
          updatedAt: now,
        })

        await db.insert(projectBacklinks).values({
          id: crypto.randomUUID(),
          projectId: pid,
          backlinkId,
          status: 'PENDING',
          createdAt: now,
          updatedAt: now,
        })
      }

      const result = await db
        .select({ count: sql<number>`count(*)` })
        .from(projectBacklinks)
        .where(eq(projectBacklinks.backlinkId, backlinkId))

      expect(result[0]?.count).toBe(3)
    })
  })
})
