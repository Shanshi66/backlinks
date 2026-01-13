import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { Settings, Trash2 } from 'lucide-react'
import type { SortingState } from '@tanstack/react-table'
import type {
  Account,
  Category,
  PriceType,
  Project,
  ProjectBacklinksSortBy,
  SortOrder,
  Status,
} from '@/types'
import type {
  ColumnFilters,
  FilterChangeHandlers,
} from '@/components/projects/columns'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Pagination } from '@/components/ui/pagination'
import { ProjectForm } from '@/components/projects/ProjectForm'
import { DeleteProjectDialog } from '@/components/projects/DeleteProjectDialog'
import { StatsCards } from '@/components/projects/StatsCards'
import { ProjectBacklinksTable } from '@/components/projects/ProjectBacklinksTable'
import { usePageHeader } from '@/components/dashboard/PageHeaderContext'
import { useProjects } from '@/components/dashboard/ProjectsContext'
import {
  deleteProjectFn,
  getProjectBacklinkCountFn,
  getProjectFn,
  getProjectStatsFn,
  listProjectBacklinksFn,
  updateProjectBacklinkStatusFn,
  updateProjectFn,
} from '@/server/projects'

export const Route = createFileRoute('/dashboard/projects/$id')({
  component: ProjectDetailPage,
})

type ProjectBacklinkItem = {
  id: string
  projectId: string
  backlinkId: string
  status: Status
  submittedAt: string | null
  submittedUrl: string | null
  backlink: {
    id: string
    url: string
    title: string
    dr: number | null
    traffic: number | null
    category: Category | null
    price: number | null
    priceType: PriceType
    dofollow: number
    account: Account
    failCount: number
  }
}

type Stats = {
  total: number
  pending: number
  waiting: number
  submitted: number
  skipped: number
  failed: number
}

type FiltersType = {
  search: string
  status: Array<Status>
  category: Array<Category>
  priceType: Array<PriceType>
  dofollow: Array<boolean>
  account: Array<Account>
}

const initialFilters: FiltersType = {
  search: '',
  status: ['PENDING', 'WAITING'],
  category: [],
  priceType: [],
  dofollow: [],
  account: [],
}

const initialSorting: SortingState = [{ id: 'title', desc: false }]

function ProjectDetailPage() {
  const { id } = Route.useParams()
  const navigate = useNavigate()
  const { setHeader } = usePageHeader()
  const { refreshProjects } = useProjects()

  // Project state
  const [project, setProject] = useState<Project | null>(null)
  const [isProjectLoading, setIsProjectLoading] = useState(true)

  // Backlinks state
  const [backlinks, setBacklinks] = useState<Array<ProjectBacklinkItem>>([])
  const [stats, setStats] = useState<Stats>({
    total: 0,
    pending: 0,
    waiting: 0,
    submitted: 0,
    skipped: 0,
    failed: 0,
  })
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [filters, setFilters] = useState<FiltersType>(initialFilters)
  const [sorting, setSorting] = useState<SortingState>(initialSorting)
  const [isBacklinksLoading, setIsBacklinksLoading] = useState(true)
  const [isStatsLoading, setIsStatsLoading] = useState(true)
  const [updatingBacklinkId, setUpdatingBacklinkId] = useState<string | null>(
    null,
  )

  // Dialog state
  const [showEditForm, setShowEditForm] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [backlinkCount, setBacklinkCount] = useState(0)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Fetch project data
  useEffect(() => {
    const fetchProject = async () => {
      try {
        const data = await getProjectFn({ data: id })
        setProject(data)
      } catch {
        toast.error('Failed to load project')
      } finally {
        setIsProjectLoading(false)
      }
    }

    fetchProject()
  }, [id])

  // Handle opening delete dialog
  const handleOpenDeleteDialog = useCallback(async () => {
    try {
      const count = await getProjectBacklinkCountFn({ data: id })
      setBacklinkCount(count)
      setShowDeleteDialog(true)
    } catch {
      toast.error('Failed to load project info')
    }
  }, [id])

  // Set page header
  useEffect(() => {
    if (project) {
      setHeader({
        title: project.name,
        actions: (
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowEditForm(true)}
            >
              <Settings className="h-4 w-4" />
              Settings
            </Button>
            <Button
              variant="destructive"
              size="sm"
              onClick={handleOpenDeleteDialog}
            >
              <Trash2 className="h-4 w-4" />
              Delete
            </Button>
          </div>
        ),
      })
    }
    return () => setHeader(null)
  }, [project, setHeader, handleOpenDeleteDialog])

  // Fetch stats
  const fetchStats = useCallback(async () => {
    setIsStatsLoading(true)
    try {
      const statsData = await getProjectStatsFn({ data: id })
      setStats(statsData)
    } catch {
      console.error('Failed to fetch stats')
    } finally {
      setIsStatsLoading(false)
    }
  }, [id])

  // Fetch backlinks
  const fetchBacklinks = useCallback(
    async (newPage = page, newFilters = filters, newSorting = sorting) => {
      setIsBacklinksLoading(true)
      // Convert SortingState to server params
      const sortBy: ProjectBacklinksSortBy =
        newSorting.length > 0
          ? (newSorting[0].id as ProjectBacklinksSortBy)
          : 'title'
      const sortOrder: SortOrder =
        newSorting.length > 0 && newSorting[0].desc ? 'desc' : 'asc'
      try {
        const result = await listProjectBacklinksFn({
          data: {
            projectId: id,
            page: newPage,
            limit: 20,
            search: newFilters.search || undefined,
            status:
              newFilters.status.length > 0 ? newFilters.status : undefined,
            category:
              newFilters.category.length > 0 ? newFilters.category : undefined,
            priceType:
              newFilters.priceType.length > 0
                ? newFilters.priceType
                : undefined,
            dofollow:
              newFilters.dofollow.length > 0 ? newFilters.dofollow : undefined,
            account:
              newFilters.account.length > 0 ? newFilters.account : undefined,
            sortBy,
            sortOrder,
          },
        })
        setBacklinks(result.items as Array<ProjectBacklinkItem>)
        setPage(result.page)
        setTotalPages(result.totalPages)
      } catch {
        toast.error('Failed to load backlinks')
      } finally {
        setIsBacklinksLoading(false)
      }
    },
    [id, page, filters, sorting],
  )

  // Initial data fetch
  useEffect(() => {
    fetchStats()
    fetchBacklinks(1, initialFilters)
  }, [id]) // Only run on id change, not on every render

  // Handle search change
  const handleSearchChange = useCallback(
    (search: string) => {
      const newFilters = { ...filters, search }
      setFilters(newFilters)
      fetchBacklinks(1, newFilters, sorting)
    },
    [fetchBacklinks, filters, sorting],
  )

  // Column filters for the table
  const columnFilters: ColumnFilters = useMemo(
    () => ({
      status: filters.status,
      category: filters.category,
      priceType: filters.priceType,
      dofollow: filters.dofollow,
      account: filters.account,
    }),
    [
      filters.status,
      filters.category,
      filters.priceType,
      filters.dofollow,
      filters.account,
    ],
  )

  // Filter change handlers for column headers
  const filterHandlers: FilterChangeHandlers = useMemo(
    () => ({
      onStatusChange: (values: Array<Status>) => {
        const newFilters = { ...filters, status: values }
        setFilters(newFilters)
        fetchBacklinks(1, newFilters, sorting)
      },
      onCategoryChange: (values: Array<Category>) => {
        const newFilters = { ...filters, category: values }
        setFilters(newFilters)
        fetchBacklinks(1, newFilters, sorting)
      },
      onPriceTypeChange: (values: Array<PriceType>) => {
        const newFilters = { ...filters, priceType: values }
        setFilters(newFilters)
        fetchBacklinks(1, newFilters, sorting)
      },
      onDofollowChange: (values: Array<boolean>) => {
        const newFilters = { ...filters, dofollow: values }
        setFilters(newFilters)
        fetchBacklinks(1, newFilters, sorting)
      },
      onAccountChange: (values: Array<Account>) => {
        const newFilters = { ...filters, account: values }
        setFilters(newFilters)
        fetchBacklinks(1, newFilters, sorting)
      },
    }),
    [fetchBacklinks, filters, sorting],
  )

  // Handle sorting changes from table headers
  const handleSortingChange = useCallback(
    (updaterOrValue: SortingState | ((prev: SortingState) => SortingState)) => {
      const newSorting =
        typeof updaterOrValue === 'function'
          ? updaterOrValue(sorting)
          : updaterOrValue
      setSorting(newSorting)
      fetchBacklinks(1, filters, newSorting)
    },
    [fetchBacklinks, filters, sorting],
  )

  // Handle page change
  const handlePageChange = useCallback(
    (newPage: number) => {
      fetchBacklinks(newPage, filters, sorting)
    },
    [fetchBacklinks, filters, sorting],
  )

  // Handle status change
  const handleStatusChange = async (backlinkId: string, status: Status) => {
    setUpdatingBacklinkId(backlinkId)
    try {
      await updateProjectBacklinkStatusFn({
        data: {
          projectId: id,
          backlinkId,
          status,
        },
      })

      // Update local state
      const shouldRecordSubmission =
        status === 'WAITING' || status === 'SUBMITTED'
      setBacklinks((prev) =>
        prev.map((pb) =>
          pb.backlinkId === backlinkId
            ? {
                ...pb,
                status,
                submittedAt: shouldRecordSubmission
                  ? new Date().toISOString()
                  : null,
              }
            : pb,
        ),
      )

      // Update stats
      fetchStats()

      const statusLabel =
        status === 'SUBMITTED'
          ? 'submitted'
          : status === 'WAITING'
            ? 'waiting'
            : status === 'SKIPPED'
              ? 'skipped'
              : status === 'FAILED'
                ? 'failed'
                : 'pending'
      toast.success(`Marked as ${statusLabel}`)
    } catch {
      toast.error('Failed to update status')
    } finally {
      setUpdatingBacklinkId(null)
    }
  }

  const handleUpdateProject = async (data: {
    name: string
    domain?: string | null
  }) => {
    setIsSubmitting(true)
    try {
      await updateProjectFn({ data: { id, ...data } })
      setProject((prev) =>
        prev ? { ...prev, name: data.name, domain: data.domain ?? null } : prev,
      )
      await refreshProjects()
      setShowEditForm(false)
      toast.success('Project updated successfully')
    } catch {
      toast.error('Failed to update project')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDeleteProject = async () => {
    setIsSubmitting(true)
    try {
      await deleteProjectFn({ data: id })
      await refreshProjects()
      toast.success('Project deleted successfully')
      navigate({ to: '/dashboard/library' })
    } catch {
      toast.error('Failed to delete project')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isProjectLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <p className="text-muted-foreground">Loading project...</p>
      </div>
    )
  }

  if (!project) {
    return (
      <div className="flex h-64 items-center justify-center">
        <p className="text-muted-foreground">Project not found</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <StatsCards stats={stats} isLoading={isStatsLoading} />

      {/* Search */}
      <div className="flex items-center">
        <Input
          type="search"
          placeholder="Search backlinks..."
          className="w-[250px]"
          value={filters.search}
          onChange={(e) => handleSearchChange(e.target.value)}
        />
      </div>

      {/* Backlinks Table */}
      <ProjectBacklinksTable
        backlinks={backlinks}
        onStatusChange={handleStatusChange}
        isLoading={isBacklinksLoading}
        isUpdating={updatingBacklinkId}
        sorting={sorting}
        onSortingChange={handleSortingChange}
        filters={columnFilters}
        filterHandlers={filterHandlers}
      />

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center">
          <Pagination
            page={page}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />
        </div>
      )}

      {/* Edit Project Form */}
      <ProjectForm
        open={showEditForm}
        onOpenChange={setShowEditForm}
        onSubmit={handleUpdateProject}
        project={project}
        isLoading={isSubmitting}
      />

      {/* Delete Project Dialog */}
      <DeleteProjectDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        onConfirm={handleDeleteProject}
        projectName={project.name}
        backlinkCount={backlinkCount}
        isLoading={isSubmitting}
      />
    </div>
  )
}
