import { env } from 'cloudflare:test'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { Database } from '@/db'
import { backlinks, createDb, projectBacklinks, projects } from '@/db'
import {
  createBacklink,
  deleteBacklink,
  exportBacklinks,
  getBacklink,
  getBacklinkProjectCount,
  importBacklinks,
  listBacklinks,
  updateBacklink,
} from '@/server/backlinks'

/**
 * Backlinks Handler Functions Tests
 *
 * These tests verify the pure handler functions for backlinks management.
 * They run in the Cloudflare Workers runtime using the D1 database.
 */

describe('Backlinks Handler Functions', () => {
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

  describe('listBacklinks', () => {
    it('should return empty result when no backlinks exist', async () => {
      const result = await listBacklinks(db, {})
      expect(result.items).toEqual([])
      expect(result.total).toBe(0)
    })

    it('should return paginated results', async () => {
      // Create 5 backlinks
      for (let i = 0; i < 5; i++) {
        await createBacklink(db, {
          url: `https://example${i}.com`,
          title: `Example ${i}`,
          priceType: 'Free',
          dofollow: true,
          account: 'required',
        })
      }

      const result = await listBacklinks(db, { page: 1, limit: 2 })

      expect(result.items).toHaveLength(2)
      expect(result.total).toBe(5)
      expect(result.totalPages).toBe(3)
    })

    it('should filter by search term', async () => {
      await createBacklink(db, {
        url: 'https://apple.com',
        title: 'Apple Site',
        priceType: 'Free',
        dofollow: true,
        account: 'required',
      })
      await createBacklink(db, {
        url: 'https://banana.com',
        title: 'Banana Site',
        priceType: 'Free',
        dofollow: true,
        account: 'required',
      })

      const result = await listBacklinks(db, { search: 'apple' })

      expect(result.items).toHaveLength(1)
      expect(result.items[0].title).toBe('Apple Site')
    })

    it('should filter by category', async () => {
      await createBacklink(db, {
        url: 'https://tech.com',
        title: 'Tech Site',
        category: 'Dev Tool',
        priceType: 'Free',
        dofollow: true,
        account: 'required',
      })
      await createBacklink(db, {
        url: 'https://health.com',
        title: 'Health Site',
        category: 'AI Tool',
        priceType: 'Free',
        dofollow: true,
        account: 'required',
      })

      const result = await listBacklinks(db, { category: 'Dev Tool' })

      expect(result.items).toHaveLength(1)
      expect(result.items[0].category).toBe('Dev Tool')
    })

    it('should filter by dofollow', async () => {
      await createBacklink(db, {
        url: 'https://dofollow.com',
        title: 'Dofollow',
        priceType: 'Free',
        dofollow: true,
        account: 'required',
      })
      await createBacklink(db, {
        url: 'https://nofollow.com',
        title: 'Nofollow',
        priceType: 'Free',
        dofollow: false,
        account: 'required',
      })

      const result = await listBacklinks(db, { dofollow: true })

      expect(result.items).toHaveLength(1)
      expect(result.items[0].dofollow).toBe(1)
    })
  })

  describe('createBacklink', () => {
    it('should create a new backlink with all fields', async () => {
      const result = await createBacklink(db, {
        url: 'https://example.com',
        title: 'Example Site',
        dr: 50,
        traffic: 10000,
        category: 'Dev Tool',
        price: 100,
        priceType: 'Paid',
        dofollow: true,
        account: 'required',
        notes: 'Test notes',
      })

      expect(result.id).toBeDefined()

      const backlink = await getBacklink(db, result.id)
      expect(backlink.url).toBe('https://example.com')
      expect(backlink.title).toBe('Example Site')
      expect(backlink.dr).toBe(50)
      expect(backlink.traffic).toBe(10000)
      expect(backlink.category).toBe('Dev Tool')
      expect(backlink.price).toBe(100)
      expect(backlink.priceType).toBe('Paid')
      expect(backlink.dofollow).toBe(1)
      expect(backlink.account).toBe('required')
      expect(backlink.notes).toBe('Test notes')
    })

    it('should auto-sync with existing projects', async () => {
      // First create a project
      const now = new Date().toISOString()
      const projectId = crypto.randomUUID()
      await db.insert(projects).values({
        id: projectId,
        name: 'Test Project',
        createdAt: now,
        updatedAt: now,
      })

      // Create a backlink
      const result = await createBacklink(db, {
        url: 'https://example.com',
        title: 'Example',
        priceType: 'Free',
        dofollow: true,
        account: 'required',
      })

      // Check that project_backlink was created
      const count = await getBacklinkProjectCount(db, result.id)
      expect(count).toBe(1)
    })
  })

  describe('getBacklink', () => {
    it('should return a backlink by ID', async () => {
      const created = await createBacklink(db, {
        url: 'https://example.com',
        title: 'Example',
        priceType: 'Free',
        dofollow: true,
        account: 'required',
      })

      const backlink = await getBacklink(db, created.id)

      expect(backlink.id).toBe(created.id)
      expect(backlink.url).toBe('https://example.com')
    })

    it('should throw error for non-existent backlink', async () => {
      await expect(getBacklink(db, 'non-existent-id')).rejects.toThrow(
        'Backlink not found',
      )
    })
  })

  describe('updateBacklink', () => {
    it('should update backlink fields', async () => {
      const created = await createBacklink(db, {
        url: 'https://original.com',
        title: 'Original',
        priceType: 'Free',
        dofollow: true,
        account: 'required',
      })

      await updateBacklink(db, {
        id: created.id,
        url: 'https://updated.com',
        title: 'Updated',
        dr: 60,
        priceType: 'Paid',
        price: 200,
        dofollow: false,
        account: 'optional',
      })

      const backlink = await getBacklink(db, created.id)
      expect(backlink.url).toBe('https://updated.com')
      expect(backlink.title).toBe('Updated')
      expect(backlink.dr).toBe(60)
      expect(backlink.priceType).toBe('Paid')
      expect(backlink.price).toBe(200)
      expect(backlink.dofollow).toBe(0)
      expect(backlink.account).toBe('optional')
    })
  })

  describe('deleteBacklink', () => {
    it('should delete a backlink', async () => {
      const created = await createBacklink(db, {
        url: 'https://example.com',
        title: 'To Delete',
        priceType: 'Free',
        dofollow: true,
        account: 'required',
      })

      await deleteBacklink(db, created.id)

      await expect(getBacklink(db, created.id)).rejects.toThrow(
        'Backlink not found',
      )
    })
  })

  describe('exportBacklinks', () => {
    it('should export all backlinks', async () => {
      await createBacklink(db, {
        url: 'https://a.com',
        title: 'Site A',
        priceType: 'Free',
        dofollow: true,
        account: 'required',
      })
      await createBacklink(db, {
        url: 'https://b.com',
        title: 'Site B',
        priceType: 'Paid',
        price: 100,
        dofollow: false,
        account: 'optional',
      })

      const result = await exportBacklinks(db)

      expect(result).toHaveLength(2)
      // Should be ordered by title
      expect(result[0].title).toBe('Site A')
      expect(result[1].title).toBe('Site B')
      // Should have correct format
      expect(result[0].dofollow).toBe(true)
      expect(result[1].dofollow).toBe(false)
    })
  })

  describe('importBacklinks', () => {
    it('should import multiple backlinks', async () => {
      const result = await importBacklinks(db, {
        backlinks: [
          {
            url: 'https://import1.com',
            title: 'Import 1',
            priceType: 'Free',
            dofollow: true,
            account: 'required',
          },
          {
            url: 'https://import2.com',
            title: 'Import 2',
            priceType: 'Paid',
            price: 50,
            dofollow: false,
            account: 'optional',
          },
        ],
      })

      expect(result.success).toBe(2)
      expect(result.skipped).toBe(0)
      expect(result.failed).toBe(0)

      const all = await listBacklinks(db, {})
      expect(all.total).toBe(2)
    })

    it('should skip duplicate URLs', async () => {
      // Create existing backlink
      await createBacklink(db, {
        url: 'https://existing.com',
        title: 'Existing',
        priceType: 'Free',
        dofollow: true,
        account: 'required',
      })

      const result = await importBacklinks(db, {
        backlinks: [
          {
            url: 'https://existing.com',
            title: 'Duplicate',
            priceType: 'Free',
            dofollow: true,
            account: 'required',
          },
          {
            url: 'https://new.com',
            title: 'New',
            priceType: 'Free',
            dofollow: true,
            account: 'required',
          },
        ],
      })

      expect(result.success).toBe(1)
      expect(result.skipped).toBe(1)

      const all = await listBacklinks(db, {})
      expect(all.total).toBe(2)
    })
  })
})
