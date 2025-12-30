import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/dashboard/projects/$id')({
  component: ProjectDetailPage,
})

function ProjectDetailPage() {
  const { id } = Route.useParams()

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Project: {id}</h1>
        <div className="flex gap-2">
          <button
            type="button"
            className="rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium hover:bg-accent"
          >
            Settings
          </button>
          <button
            type="button"
            className="rounded-lg border border-destructive bg-destructive/10 px-4 py-2 text-sm font-medium text-destructive hover:bg-destructive/20"
          >
            Delete
          </button>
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
    </div>
  )
}
