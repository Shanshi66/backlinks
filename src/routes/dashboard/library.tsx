import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/dashboard/library')({
  component: LibraryPage,
})

function LibraryPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Library</h1>
        <button
          type="button"
          className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          + Add Backlink
        </button>
      </div>

      {/* Placeholder for filters */}
      <div className="flex gap-4 rounded-lg border border-border bg-card p-4">
        <span className="text-sm text-muted-foreground">
          Filters will be implemented in Phase 3
        </span>
      </div>

      {/* Placeholder for table */}
      <div className="rounded-lg border border-border bg-card p-8 text-center">
        <p className="text-muted-foreground">
          Backlinks table will be implemented in Phase 3
        </p>
      </div>
    </div>
  )
}
