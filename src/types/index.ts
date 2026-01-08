import type { backlinks, projectBacklinks } from '@/db/schema'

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
export type BacklinksSortBy = 'dr' | 'price' | 'createdAt' | 'title' | 'traffic'

/** 项目外链排序字段 */
export type ProjectBacklinksSortBy =
  | 'dr'
  | 'price'
  | 'title'
  | 'traffic'
  | 'status'
  | 'submittedAt'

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
