import { env } from 'cloudflare:test'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { Database } from '@/db'
import { backlinks, createDb, projectBacklinks, projects } from '@/db'
import {
  createProject,
  deleteProject,
  getProject,
  getProjectBacklinkCount,
  getProjectStats,
  listProjectBacklinks,
  listProjects,
  updateProject,
  updateProjectBacklinkStatus,
} from '@/server/projects'

/**
 * Projects Handler Functions Tests
 *
 * These tests verify the pure handler functions for projects management.
 * They run in the Cloudflare Workers runtime using the D1 database.
 */

describe('Projects Handler Functions', () => {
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

  describe('listProjects', () => {
    it('should return empty array when no projects exist', async () => {
      const result = await listProjects(db)
      expect(result).toEqual([])
    })

    it('should return all projects ordered by name', async () => {
      // Create projects in non-alphabetical order
      await createProject(db, { name: 'Zebra Project', domain: 'zebra.com' })
      await createProject(db, { name: 'Alpha Project', domain: 'alpha.com' })
      await createProject(db, { name: 'Beta Project', domain: 'beta.com' })

      const result = await listProjects(db)

      expect(result).toHaveLength(3)
      expect(result[0].name).toBe('Alpha Project')
      expect(result[1].name).toBe('Beta Project')
      expect(result[2].name).toBe('Zebra Project')
    })
  })

  describe('createProject', () => {
    it('should create a new project with all fields', async () => {
      const result = await createProject(db, {
        name: 'Test Project',
        domain: 'testproject.com',
      })

      expect(result.id).toBeDefined()

      const project = await getProject(db, result.id)
      expect(project.name).toBe('Test Project')
      expect(project.domain).toBe('testproject.com')
      expect(project.createdAt).toBeDefined()
      expect(project.updatedAt).toBeDefined()
    })

    it('should create a project without domain', async () => {
      const result = await createProject(db, { name: 'No Domain Project' })

      const project = await getProject(db, result.id)
      expect(project.name).toBe('No Domain Project')
      expect(project.domain).toBeNull()
    })

    it('should auto-sync with existing backlinks', async () => {
      // First create a backlink
      const now = new Date().toISOString()
      const backlinkId = crypto.randomUUID()
      await db.insert(backlinks).values({
        id: backlinkId,
        url: 'https://example.com',
        title: 'Example',
        priceType: 'Free',
        dofollow: 1,
        account: 'required',
        createdAt: now,
        updatedAt: now,
      })

      // Create a project
      const result = await createProject(db, { name: 'New Project' })

      // Check that project_backlink was created
      const count = await getProjectBacklinkCount(db, result.id)
      expect(count).toBe(1)
    })
  })

  describe('getProject', () => {
    it('should return a project by ID', async () => {
      const created = await createProject(db, {
        name: 'Test Project',
        domain: 'test.com',
      })

      const project = await getProject(db, created.id)

      expect(project.id).toBe(created.id)
      expect(project.name).toBe('Test Project')
      expect(project.domain).toBe('test.com')
    })

    it('should throw error for non-existent project', async () => {
      await expect(getProject(db, 'non-existent-id')).rejects.toThrow(
        'Project not found',
      )
    })
  })

  describe('updateProject', () => {
    it('should update project name and domain', async () => {
      const created = await createProject(db, {
        name: 'Original Name',
        domain: 'original.com',
      })

      await updateProject(db, {
        id: created.id,
        name: 'Updated Name',
        domain: 'updated.com',
      })

      const project = await getProject(db, created.id)
      expect(project.name).toBe('Updated Name')
      expect(project.domain).toBe('updated.com')
    })

    it('should clear domain when set to null', async () => {
      const created = await createProject(db, {
        name: 'Test',
        domain: 'test.com',
      })

      await updateProject(db, {
        id: created.id,
        name: 'Test',
        domain: null,
      })

      const project = await getProject(db, created.id)
      expect(project.domain).toBeNull()
    })
  })

  describe('deleteProject', () => {
    it('should delete a project', async () => {
      const created = await createProject(db, { name: 'To Delete' })

      await deleteProject(db, created.id)

      await expect(getProject(db, created.id)).rejects.toThrow(
        'Project not found',
      )
    })

    it('should cascade delete project_backlinks', async () => {
      // Create backlink first
      const now = new Date().toISOString()
      const backlinkId = crypto.randomUUID()
      await db.insert(backlinks).values({
        id: backlinkId,
        url: 'https://example.com',
        title: 'Example',
        priceType: 'Free',
        dofollow: 1,
        account: 'required',
        createdAt: now,
        updatedAt: now,
      })

      // Create project (auto-creates project_backlink)
      const created = await createProject(db, { name: 'To Delete' })
      expect(await getProjectBacklinkCount(db, created.id)).toBe(1)

      // Delete project
      await deleteProject(db, created.id)

      // Verify project_backlinks are also deleted
      const result = await listProjects(db)
      expect(result).toHaveLength(0)
    })
  })

  describe('getProjectStats', () => {
    it('should return correct statistics', async () => {
      // Create project
      const project = await createProject(db, { name: 'Stats Test' })

      // Create backlinks
      const now = new Date().toISOString()
      for (let i = 0; i < 6; i++) {
        await db.insert(backlinks).values({
          id: crypto.randomUUID(),
          url: `https://example${i}.com`,
          title: `Example ${i}`,
          priceType: 'Free',
          dofollow: 1,
          account: 'required',
          createdAt: now,
          updatedAt: now,
        })
      }

      // Manually create project_backlinks with different statuses
      const allBacklinks = await db.select().from(backlinks)
      const statuses = [
        'PENDING',
        'PENDING',
        'SUBMITTED',
        'WAITING',
        'SKIPPED',
        'FAILED',
      ]

      for (let i = 0; i < allBacklinks.length; i++) {
        await db.insert(projectBacklinks).values({
          id: crypto.randomUUID(),
          projectId: project.id,
          backlinkId: allBacklinks[i].id,
          status: statuses[i] as
            | 'PENDING'
            | 'SUBMITTED'
            | 'WAITING'
            | 'SKIPPED'
            | 'FAILED',
          createdAt: now,
          updatedAt: now,
        })
      }

      const stats = await getProjectStats(db, project.id)

      expect(stats.total).toBe(6)
      expect(stats.pending).toBe(2)
      expect(stats.submitted).toBe(1)
      expect(stats.waiting).toBe(1)
      expect(stats.skipped).toBe(1)
      expect(stats.failed).toBe(1)
    })
  })

  describe('updateProjectBacklinkStatus', () => {
    it('should update status to SUBMITTED with submittedAt', async () => {
      // Create project and backlink
      const project = await createProject(db, { name: 'Test' })
      const now = new Date().toISOString()
      const backlinkId = crypto.randomUUID()
      await db.insert(backlinks).values({
        id: backlinkId,
        url: 'https://example.com',
        title: 'Example',
        priceType: 'Free',
        dofollow: 1,
        account: 'required',
        createdAt: now,
        updatedAt: now,
      })
      await db.insert(projectBacklinks).values({
        id: crypto.randomUUID(),
        projectId: project.id,
        backlinkId: backlinkId,
        status: 'PENDING',
        createdAt: now,
        updatedAt: now,
      })

      await updateProjectBacklinkStatus(db, {
        projectId: project.id,
        backlinkId: backlinkId,
        status: 'SUBMITTED',
        submittedUrl: 'https://submitted.com/post',
      })

      const result = await listProjectBacklinks(db, { projectId: project.id })
      expect(result.items[0].status).toBe('SUBMITTED')
      expect(result.items[0].submittedAt).toBeDefined()
      expect(result.items[0].submittedUrl).toBe('https://submitted.com/post')
    })

    it('should update status to FAILED and clear timestamps', async () => {
      // Create project and backlink
      const project = await createProject(db, { name: 'Test' })
      const now = new Date().toISOString()
      const backlinkId = crypto.randomUUID()
      await db.insert(backlinks).values({
        id: backlinkId,
        url: 'https://example.com',
        title: 'Example',
        priceType: 'Free',
        dofollow: 1,
        account: 'required',
        createdAt: now,
        updatedAt: now,
      })
      await db.insert(projectBacklinks).values({
        id: crypto.randomUUID(),
        projectId: project.id,
        backlinkId: backlinkId,
        status: 'WAITING',
        submittedAt: now,
        createdAt: now,
        updatedAt: now,
      })

      await updateProjectBacklinkStatus(db, {
        projectId: project.id,
        backlinkId: backlinkId,
        status: 'FAILED',
      })

      const result = await listProjectBacklinks(db, { projectId: project.id })
      expect(result.items[0].status).toBe('FAILED')
      expect(result.items[0].submittedAt).toBeNull()
      expect(result.items[0].submittedUrl).toBeNull()
    })

    it('should clear submittedAt when status is PENDING', async () => {
      // Create project and backlink
      const project = await createProject(db, { name: 'Test' })
      const now = new Date().toISOString()
      const backlinkId = crypto.randomUUID()
      await db.insert(backlinks).values({
        id: backlinkId,
        url: 'https://example.com',
        title: 'Example',
        priceType: 'Free',
        dofollow: 1,
        account: 'required',
        createdAt: now,
        updatedAt: now,
      })
      await db.insert(projectBacklinks).values({
        id: crypto.randomUUID(),
        projectId: project.id,
        backlinkId: backlinkId,
        status: 'SUBMITTED',
        submittedAt: now,
        submittedUrl: 'https://old.com',
        createdAt: now,
        updatedAt: now,
      })

      await updateProjectBacklinkStatus(db, {
        projectId: project.id,
        backlinkId: backlinkId,
        status: 'PENDING',
      })

      const result = await listProjectBacklinks(db, { projectId: project.id })
      expect(result.items[0].status).toBe('PENDING')
      expect(result.items[0].submittedAt).toBeNull()
      expect(result.items[0].submittedUrl).toBeNull()
    })
  })
})
