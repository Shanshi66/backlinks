import { Link, useLocation } from '@tanstack/react-router'
import { ChevronDown, FolderKanban, Library, Plus } from 'lucide-react'
import { useState } from 'react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

interface Project {
  id: string
  name: string
}

interface DashboardSidebarProps {
  projects?: Array<Project>
  onNewProject?: () => void
}

export function DashboardSidebar({
  projects = [],
  onNewProject,
}: DashboardSidebarProps) {
  const location = useLocation()
  const [projectsExpanded, setProjectsExpanded] = useState(true)

  const isLibraryActive = location.pathname === '/dashboard/library'

  return (
    <aside className="flex w-64 flex-col border-r border-border bg-sidebar">
      <nav className="flex-1 space-y-1 p-4">
        {/* Library Link */}
        <Link
          to="/dashboard/library"
          className={cn(
            'flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors',
            isLibraryActive
              ? 'bg-sidebar-accent text-sidebar-accent-foreground'
              : 'text-sidebar-foreground hover:bg-sidebar-accent/50',
          )}
        >
          <Library className="h-4 w-4" />
          <span>Library</span>
        </Link>

        {/* Projects Section */}
        <div className="pt-4">
          <button
            type="button"
            onClick={() => setProjectsExpanded(!projectsExpanded)}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-sidebar-foreground transition-colors hover:bg-sidebar-accent/50"
          >
            <FolderKanban className="h-4 w-4" />
            <span className="flex-1 text-left">Projects</span>
            <ChevronDown
              className={cn(
                'h-4 w-4 transition-transform',
                projectsExpanded ? 'rotate-0' : '-rotate-90',
              )}
            />
          </button>

          {projectsExpanded && (
            <div className="ml-4 mt-1 space-y-1 border-l border-sidebar-border pl-4">
              {projects.map((project) => {
                const isActive =
                  location.pathname === `/dashboard/projects/${project.id}`
                return (
                  <Link
                    key={project.id}
                    to="/dashboard/projects/$id"
                    params={{ id: project.id }}
                    className={cn(
                      'block rounded-lg px-3 py-1.5 text-sm transition-colors',
                      isActive
                        ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                        : 'text-sidebar-foreground hover:bg-sidebar-accent/50',
                    )}
                  >
                    {project.name}
                  </Link>
                )
              })}

              {/* New Project Button */}
              <Button
                variant="ghost"
                size="sm"
                className="w-full justify-start gap-2 text-muted-foreground"
                onClick={onNewProject}
              >
                <Plus className="h-4 w-4" />
                <span>New Project</span>
              </Button>
            </div>
          )}
        </div>
      </nav>
    </aside>
  )
}
