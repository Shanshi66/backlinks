import { useMemo } from 'react'
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
} from '@tanstack/react-table'
import { createBacklinksColumns } from './columns'
import type { OnChangeFn, SortingState } from '@tanstack/react-table'
import type { Backlink } from '@/db/schema'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

type Props = {
  backlinks: Array<Backlink>
  onEdit: (backlink: Backlink) => void
  onDelete: (backlink: Backlink) => void
  isLoading?: boolean
  sorting: SortingState
  onSortingChange: OnChangeFn<SortingState>
}

export function BacklinksTable({
  backlinks,
  onEdit,
  onDelete,
  isLoading,
  sorting,
  onSortingChange,
}: Props) {
  // Memoize columns to prevent unnecessary re-renders
  const columns = useMemo(
    () => createBacklinksColumns(onEdit, onDelete),
    [onEdit, onDelete],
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
          No backlinks found. Add your first backlink to get started.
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
