import { Outlet, useRouteContext } from '@tanstack/react-router'
import { DashboardHeader } from './DashboardHeader'
import { DashboardSidebar } from './DashboardSidebar'

// TODO: Replace with real data from API
const mockProjects = [
  { id: '1', name: 'Example Site 1' },
  { id: '2', name: 'Example Site 2' },
]

export function DashboardLayout() {
  const { user } = useRouteContext({ from: '/dashboard' })

  return (
    <div className="flex h-screen flex-col">
      <DashboardHeader userEmail={user.email} />
      <div className="flex flex-1 overflow-hidden">
        <DashboardSidebar projects={mockProjects} />
        <main className="flex-1 overflow-auto bg-background p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
