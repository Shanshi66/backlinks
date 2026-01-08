import { useMemo } from 'react'
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
} from '@tanstack/react-table'
import { createProjectBacklinksColumns } from './columns'
import type { OnChangeFn, SortingState } from '@tanstack/react-table'
import type { ProjectBacklinkItem } from './columns'
import type { Status } from '@/types'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

type Props = {
  backlinks: Array<ProjectBacklinkItem>
  onStatusChange: (backlinkId: string, status: Status) => void
  isLoading?: boolean
  isUpdating?: string | null
  sorting: SortingState
  onSortingChange: OnChangeFn<SortingState>
}

export function ProjectBacklinksTable({
  backlinks,
  onStatusChange,
  isLoading,
  isUpdating = null,
  sorting,
  onSortingChange,
}: Props) {
  // Memoize columns to prevent unnecessary re-renders
  const columns = useMemo(
    () => createProjectBacklinksColumns(onStatusChange, isUpdating),
    [onStatusChange, isUpdating],
  )

  const table = useReactTable({
    data: backlinks,
    columns,
    getCoreRowModel: getCoreRowModel(),
    // Sorting and filtering are handled server-side
    manualSorting: true,
    manualFiltering: true,
    state: { sorting },
    onSortingChange,
  })

  if (isLoading) {
    return (
      <div className="rounded-lg border border-border bg-card p-8 text-center">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    )
  }

  if (backlinks.length === 0) {
    return (
      <div className="rounded-lg border border-border bg-card p-8 text-center">
        <p className="text-muted-foreground">
          No backlinks found matching your filters.
        </p>
      </div>
    )
  }

  return (
    <div className="rounded-lg border border-border bg-card">
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => {
                const meta = header.column.columnDef.meta as
                  | { className?: string }
                  | undefined
                return (
                  <TableHead key={header.id} className={meta?.className}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
                        )}
                  </TableHead>
                )
              })}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {table.getRowModel().rows.map((row) => (
            <TableRow key={row.id}>
              {row.getVisibleCells().map((cell) => {
                const meta = cell.column.columnDef.meta as
                  | { className?: string }
                  | undefined
                return (
                  <TableCell key={cell.id} className={meta?.className}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                )
              })}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
