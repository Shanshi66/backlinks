import { useMemo } from 'react'
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
} from '@tanstack/react-table'
import { createProjectBacklinksColumns } from './columns'
import type {
  ColumnFilters,
  FilterChangeHandlers,
  ProjectBacklinkItem,
} from './columns'
import type { OnChangeFn, SortingState } from '@tanstack/react-table'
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
  filters: ColumnFilters
  filterHandlers: FilterChangeHandlers
}

export function ProjectBacklinksTable({
  backlinks,
  onStatusChange,
  isLoading,
  isUpdating = null,
  sorting,
  onSortingChange,
  filters,
  filterHandlers,
}: Props) {
  // Memoize columns to prevent unnecessary re-renders
  const columns = useMemo(
    () =>
      createProjectBacklinksColumns(
        onStatusChange,
        isUpdating,
        filters,
        filterHandlers,
      ),
    [onStatusChange, isUpdating, filters, filterHandlers],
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
          {table.getRowModel().rows.length > 0 ? (
            table.getRowModel().rows.map((row) => (
              <TableRow key={row.id}>
                {row.getVisibleCells().map((cell) => {
                  const meta = cell.column.columnDef.meta as
                    | { className?: string }
                    | undefined
                  return (
                    <TableCell key={cell.id} className={meta?.className}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
                      )}
                    </TableCell>
                  )
                })}
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell
                colSpan={columns.length}
                className="h-24 text-center text-muted-foreground"
              >
                No backlinks found matching your filters.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  )
}
