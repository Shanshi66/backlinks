import { Outlet, useRouteContext } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { DashboardHeader } from './DashboardHeader'
import { DashboardSidebar } from './DashboardSidebar'
import { ProjectForm } from '@/components/projects/ProjectForm'
import { createProjectFn, listProjectsFn } from '@/server/projects'

type Project = {
  id: string
  name: string
}

export function DashboardLayout() {
  const { user } = useRouteContext({ from: '/dashboard' })

  const [projects, setProjects] = useState<Array<Project>>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showProjectForm, setShowProjectForm] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Fetch projects on mount
  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const data = await listProjectsFn()
        setProjects(data.map((p) => ({ id: p.id, name: p.name })))
      } catch {
        toast.error('Failed to load projects')
      } finally {
        setIsLoading(false)
      }
    }

    fetchProjects()
  }, [])

  const handleNewProject = () => {
    setShowProjectForm(true)
  }

  const handleCreateProject = async (data: {
    name: string
    domain?: string | null
  }) => {
    setIsSubmitting(true)
    try {
      const result = await createProjectFn({ data })
      // Add new project to list
      setProjects((prev) => [...prev, { id: result.id, name: data.name }])
      setShowProjectForm(false)
      toast.success('Project created successfully')
    } catch {
      toast.error('Failed to create project')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="flex h-screen flex-col">
      <DashboardHeader userEmail={user.email} />
      <div className="flex flex-1 overflow-hidden">
        <DashboardSidebar
          projects={isLoading ? [] : projects}
          onNewProject={handleNewProject}
        />
        <main className="flex-1 overflow-auto bg-background p-6">
          <Outlet />
        </main>
      </div>

      {/* Project Form Modal */}
      <ProjectForm
        open={showProjectForm}
        onOpenChange={setShowProjectForm}
        onSubmit={handleCreateProject}
        isLoading={isSubmitting}
      />
    </div>
  )
}
