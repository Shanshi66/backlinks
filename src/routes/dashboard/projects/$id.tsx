import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Settings, Trash2 } from 'lucide-react'
import type { Project } from '@/db/schema'
import type { ProjectBacklinksFiltersType } from '@/components/projects/ProjectBacklinksFilters'
import { Button } from '@/components/ui/button'
import { Pagination } from '@/components/ui/pagination'
import { ProjectForm } from '@/components/projects/ProjectForm'
import { DeleteProjectDialog } from '@/components/projects/DeleteProjectDialog'
import { StatsCards } from '@/components/projects/StatsCards'
import { ProjectBacklinksFilters } from '@/components/projects/ProjectBacklinksFilters'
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
import { listCategoriesFn } from '@/server/backlinks'

export const Route = createFileRoute('/dashboard/projects/$id')({
  component: ProjectDetailPage,
})

type ProjectBacklink = {
  id: string
  projectId: string
  backlinkId: string
  status: 'PENDING' | 'SUBMITTED' | 'SKIPPED'
  submittedAt: string | null
  submittedUrl: string | null
  backlink: {
    id: string
    url: string
    title: string
    dr: number | null
    category: string | null
    price: number | null
  }
}

type Stats = {
  total: number
  pending: number
  submitted: number
  skipped: number
}

const initialFilters: ProjectBacklinksFiltersType = {
  search: '',
  status: '',
  category: '',
  drMin: '',
  drMax: '',
  priceMin: '',
  priceMax: '',
  sortBy: 'title',
  sortOrder: 'asc',
}

function ProjectDetailPage() {
  const { id } = Route.useParams()
  const navigate = useNavigate()
  const { setHeader } = usePageHeader()
  const { refreshProjects } = useProjects()

  // Project state
  const [project, setProject] = useState<Project | null>(null)
  const [isProjectLoading, setIsProjectLoading] = useState(true)

  // Backlinks state
  const [backlinks, setBacklinks] = useState<Array<ProjectBacklink>>([])
  const [stats, setStats] = useState<Stats>({
    total: 0,
    pending: 0,
    submitted: 0,
    skipped: 0,
  })
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [filters, setFilters] =
    useState<ProjectBacklinksFiltersType>(initialFilters)
  const [categories, setCategories] = useState<Array<string>>([])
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
        subtitle: project.domain ?? undefined,
        actions: (
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowEditForm(true)}
            >
              <Settings className="mr-2 h-4 w-4" />
              Settings
            </Button>
            <Button
              variant="destructive"
              size="sm"
              onClick={handleOpenDeleteDialog}
            >
              <Trash2 className="mr-2 h-4 w-4" />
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
    async (newPage = page, newFilters = filters) => {
      setIsBacklinksLoading(true)
      try {
        const result = await listProjectBacklinksFn({
          data: {
            projectId: id,
            page: newPage,
            limit: 20,
            search: newFilters.search || undefined,
            status: newFilters.status || undefined,
            category: newFilters.category || undefined,
            drMin: newFilters.drMin
              ? parseInt(newFilters.drMin, 10)
              : undefined,
            drMax: newFilters.drMax
              ? parseInt(newFilters.drMax, 10)
              : undefined,
            priceMin: newFilters.priceMin
              ? parseFloat(newFilters.priceMin)
              : undefined,
            priceMax: newFilters.priceMax
              ? parseFloat(newFilters.priceMax)
              : undefined,
            sortBy: newFilters.sortBy,
            sortOrder: newFilters.sortOrder,
          },
        })
        setBacklinks(result.items as Array<ProjectBacklink>)
        setPage(result.page)
        setTotalPages(result.totalPages)
      } catch {
        toast.error('Failed to load backlinks')
      } finally {
        setIsBacklinksLoading(false)
      }
    },
    [id, page, filters],
  )

  // Fetch categories
  const fetchCategories = useCallback(async () => {
    try {
      const cats = await listCategoriesFn()
      setCategories(cats)
    } catch {
      console.error('Failed to fetch categories')
    }
  }, [])

  // Initial data fetch
  useEffect(() => {
    fetchStats()
    fetchBacklinks(1, initialFilters)
    fetchCategories()
  }, [id]) // Only run on id change, not on every render

  // Handle filter changes
  const handleFiltersChange = useCallback(
    (newFilters: ProjectBacklinksFiltersType) => {
      setFilters(newFilters)
      fetchBacklinks(1, newFilters)
    },
    [fetchBacklinks],
  )

  // Handle page change
  const handlePageChange = useCallback(
    (newPage: number) => {
      fetchBacklinks(newPage, filters)
    },
    [fetchBacklinks, filters],
  )

  // Handle status change
  const handleStatusChange = async (
    backlinkId: string,
    status: 'PENDING' | 'SUBMITTED' | 'SKIPPED',
  ) => {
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
      setBacklinks((prev) =>
        prev.map((pb) =>
          pb.backlinkId === backlinkId
            ? {
                ...pb,
                status,
                submittedAt:
                  status === 'SUBMITTED' ? new Date().toISOString() : null,
              }
            : pb,
        ),
      )

      // Update stats
      fetchStats()

      const statusLabel =
        status === 'SUBMITTED'
          ? 'submitted'
          : status === 'SKIPPED'
            ? 'skipped'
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

      {/* Filters */}
      <ProjectBacklinksFilters
        filters={filters}
        onFiltersChange={handleFiltersChange}
        categories={categories}
      />

      {/* Backlinks Table */}
      <ProjectBacklinksTable
        backlinks={backlinks}
        onStatusChange={handleStatusChange}
        isLoading={isBacklinksLoading}
        isUpdating={updatingBacklinkId}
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
