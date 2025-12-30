import { Link, useLocation, useNavigate } from '@tanstack/react-router'
import {
  ChevronUp,
  FolderKanban,
  Library,
  Link2,
  LogOut,
  Plus,
} from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar'
import { logoutFn } from '@/server/auth'

interface Project {
  id: string
  name: string
}

interface AppSidebarProps {
  projects?: Array<Project>
  userEmail?: string
  onNewProject?: () => void
}

export function AppSidebar({
  projects = [],
  userEmail,
  onNewProject,
}: AppSidebarProps) {
  const location = useLocation()
  const navigate = useNavigate()

  const isLibraryActive = location.pathname === '/dashboard/library'

  const handleLogout = async () => {
    await logoutFn()
    navigate({ to: '/login' })
  }

  return (
    <Sidebar>
      {/* Header with Logo */}
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <Link to="/dashboard/library">
                <div className="bg-primary text-primary-foreground flex aspect-square size-8 items-center justify-center rounded-lg">
                  <Link2 className="size-4" />
                </div>
                <div className="flex flex-col gap-0.5 leading-none">
                  <span className="font-semibold">Backlink Tracker</span>
                  <span className="text-xs text-muted-foreground">
                    Dashboard
                  </span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      {/* Main Content */}
      <SidebarContent>
        {/* Library */}
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={isLibraryActive}>
                  <Link to="/dashboard/library">
                    <Library className="size-4" />
                    <span>Library</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Projects */}
        <SidebarGroup>
          <SidebarGroupLabel>
            <FolderKanban className="mr-2 size-4" />
            Projects
          </SidebarGroupLabel>
          <SidebarGroupAction title="Add Project" onClick={onNewProject}>
            <Plus />
            <span className="sr-only">Add Project</span>
          </SidebarGroupAction>
          <SidebarGroupContent>
            <SidebarMenu>
              {projects.map((project) => {
                const isActive =
                  location.pathname === `/dashboard/projects/${project.id}`
                return (
                  <SidebarMenuItem key={project.id}>
                    <SidebarMenuButton asChild isActive={isActive}>
                      <Link
                        to="/dashboard/projects/$id"
                        params={{ id: project.id }}
                      >
                        <span>{project.name}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
              {projects.length === 0 && (
                <SidebarMenuItem>
                  <SidebarMenuButton
                    className="text-muted-foreground"
                    onClick={onNewProject}
                  >
                    <Plus className="size-4" />
                    <span>New Project</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              )}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      {/* Footer with User Info */}
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton>
                  <div className="bg-muted flex size-6 items-center justify-center rounded-full text-xs font-medium">
                    {userEmail?.charAt(0).toUpperCase() || 'U'}
                  </div>
                  <span className="truncate">{userEmail || 'User'}</span>
                  <ChevronUp className="ml-auto size-4" />
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                side="top"
                align="start"
                className="w-[calc(var(--radix-popper-anchor-width)+2px)] p-0 -ml-px"
              >
                <DropdownMenuItem onClick={handleLogout} className="m-1">
                  <LogOut className="size-4" />
                  <span>Logout</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}
