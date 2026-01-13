import { integer, real, sqliteTable, text } from 'drizzle-orm/sqlite-core'
import { relations } from 'drizzle-orm'

// 外链表
export const backlinks = sqliteTable('backlinks', {
  id: text('id').primaryKey(),
  url: text('url').notNull().unique(),
  title: text('title').notNull(),
  dr: integer('dr'), // Domain Rating 0-100
  traffic: integer('traffic').notNull().default(0),
  category: text('category', {
    enum: [
      'Open Source',
      'Dev Tool',
      'AI Tool',
      'Boilerplates',
      'Anything',
      'Directories',
    ],
  }),
  price: real('price'),
  priceType: text('price_type', { enum: ['Free', 'Mixed', 'Paid'] }).notNull(),
  dofollow: integer('dofollow').notNull().default(0), // 0 = nofollow, 1 = dofollow
  account: text('account', { enum: ['required', 'optional'] })
    .notNull()
    .default('optional'),
  notes: text('notes'),
  failCount: integer('fail_count').notNull().default(0),
  createdAt: text('created_at')
    .notNull()
    .$defaultFn(() => new Date().toISOString()),
  updatedAt: text('updated_at')
    .notNull()
    .$defaultFn(() => new Date().toISOString()),
})

// 项目表
export const projects = sqliteTable('projects', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  domain: text('domain'),
  createdAt: text('created_at')
    .notNull()
    .$defaultFn(() => new Date().toISOString()),
  updatedAt: text('updated_at')
    .notNull()
    .$defaultFn(() => new Date().toISOString()),
})

// 项目外链关联表
export const projectBacklinks = sqliteTable('project_backlinks', {
  id: text('id').primaryKey(),
  projectId: text('project_id')
    .notNull()
    .references(() => projects.id, { onDelete: 'cascade' }),
  backlinkId: text('backlink_id')
    .notNull()
    .references(() => backlinks.id, { onDelete: 'cascade' }),
  status: text('status', {
    enum: ['PENDING', 'WAITING', 'SUBMITTED', 'SKIPPED', 'FAILED'],
  })
    .notNull()
    .default('PENDING'),
  submittedAt: text('submitted_at'),
  submittedUrl: text('submitted_url'),
  notes: text('notes'),
  createdAt: text('created_at')
    .notNull()
    .$defaultFn(() => new Date().toISOString()),
  updatedAt: text('updated_at')
    .notNull()
    .$defaultFn(() => new Date().toISOString()),
})

// Relations
export const backlinksRelations = relations(backlinks, ({ many }) => ({
  projectBacklinks: many(projectBacklinks),
}))

export const projectsRelations = relations(projects, ({ many }) => ({
  projectBacklinks: many(projectBacklinks),
}))

export const projectBacklinksRelations = relations(
  projectBacklinks,
  ({ one }) => ({
    project: one(projects, {
      fields: [projectBacklinks.projectId],
      references: [projects.id],
    }),
    backlink: one(backlinks, {
      fields: [projectBacklinks.backlinkId],
      references: [backlinks.id],
    }),
  }),
)

// Type exports
export type Backlink = typeof backlinks.$inferSelect
export type NewBacklink = typeof backlinks.$inferInsert
export type Project = typeof projects.$inferSelect
export type NewProject = typeof projects.$inferInsert
export type ProjectBacklink = typeof projectBacklinks.$inferSelect
export type NewProjectBacklink = typeof projectBacklinks.$inferInsert
