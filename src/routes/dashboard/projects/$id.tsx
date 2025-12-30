import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Settings, Trash2 } from 'lucide-react'
import type { Project } from '@/db/schema'
import { Button } from '@/components/ui/button'
import { ProjectForm } from '@/components/projects/ProjectForm'
import { DeleteProjectDialog } from '@/components/projects/DeleteProjectDialog'
import {
  deleteProjectFn,
  getProjectBacklinkCountFn,
  getProjectFn,
  updateProjectFn,
} from '@/server/projects'

export const Route = createFileRoute('/dashboard/projects/$id')({
  component: ProjectDetailPage,
})

function ProjectDetailPage() {
  const { id } = Route.useParams()
  const navigate = useNavigate()

  const [project, setProject] = useState<Project | null>(null)
  const [isLoading, setIsLoading] = useState(true)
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
        setIsLoading(false)
      }
    }

    fetchProject()
  }, [id])

  const handleOpenDeleteDialog = async () => {
    try {
      const count = await getProjectBacklinkCountFn({ data: id })
      setBacklinkCount(count)
      setShowDeleteDialog(true)
    } catch {
      toast.error('Failed to load project info')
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
      setShowEditForm(false)
      toast.success('Project updated successfully')
      // Reload page to update sidebar
      window.location.reload()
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
      toast.success('Project deleted successfully')
      navigate({ to: '/dashboard/library' })
    } catch {
      toast.error('Failed to delete project')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isLoading) {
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{project.name}</h1>
          {project.domain && (
            <p className="text-sm text-muted-foreground">{project.domain}</p>
          )}
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setShowEditForm(true)}>
            <Settings className="mr-2 h-4 w-4" />
            Settings
          </Button>
          <Button variant="destructive" onClick={handleOpenDeleteDialog}>
            <Trash2 className="mr-2 h-4 w-4" />
            Delete
          </Button>
        </div>
      </div>

      {/* Stats placeholder */}
      <div className="grid grid-cols-4 gap-4">
        {['Total', 'Pending', 'Submitted', 'Skipped'].map((stat) => (
          <div
            key={stat}
            className="rounded-lg border border-border bg-card p-4"
          >
            <p className="text-sm text-muted-foreground">{stat}</p>
            <p className="text-2xl font-bold">--</p>
          </div>
        ))}
      </div>

      {/* Placeholder for filters */}
      <div className="flex gap-4 rounded-lg border border-border bg-card p-4">
        <span className="text-sm text-muted-foreground">
          Filters will be implemented in Phase 5
        </span>
      </div>

      {/* Placeholder for table */}
      <div className="rounded-lg border border-border bg-card p-8 text-center">
        <p className="text-muted-foreground">
          Project backlinks table will be implemented in Phase 5
        </p>
      </div>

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
