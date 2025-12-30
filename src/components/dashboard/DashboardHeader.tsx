import { Link, useNavigate } from '@tanstack/react-router'
import { Link2, LogOut } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { logoutFn } from '@/server/auth'

type DashboardHeaderProps = {
  userEmail?: string
}

export function DashboardHeader({ userEmail }: DashboardHeaderProps) {
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logoutFn()
    navigate({ to: '/login' })
  }

  return (
    <header className="flex h-14 items-center justify-between border-b border-border bg-card px-6">
      <Link to="/dashboard/library" className="flex items-center gap-2">
        <Link2 className="h-5 w-5 text-primary" />
        <span className="text-lg font-semibold">Backlink Tracker</span>
      </Link>

      <div className="flex items-center gap-4">
        <span className="text-sm text-muted-foreground">
          {userEmail || 'User'}
        </span>
        <Button
          variant="ghost"
          size="sm"
          className="gap-2"
          onClick={handleLogout}
        >
          <LogOut className="h-4 w-4" />
          <span>Logout</span>
        </Button>
      </div>
    </header>
  )
}
