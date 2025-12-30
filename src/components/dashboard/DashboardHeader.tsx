import { Link } from '@tanstack/react-router'
import { LogOut, Link2 } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function DashboardHeader() {
  return (
    <header className="flex h-14 items-center justify-between border-b border-border bg-card px-6">
      <Link to="/dashboard/library" className="flex items-center gap-2">
        <Link2 className="h-5 w-5 text-primary" />
        <span className="text-lg font-semibold">Backlink Tracker</span>
      </Link>

      <div className="flex items-center gap-4">
        <span className="text-sm text-muted-foreground">admin@example.com</span>
        <Button variant="ghost" size="sm" className="gap-2">
          <LogOut className="h-4 w-4" />
          <span>Logout</span>
        </Button>
      </div>
    </header>
  )
}
