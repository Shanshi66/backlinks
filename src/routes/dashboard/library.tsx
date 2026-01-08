import { useCallback, useEffect, useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { useServerFn } from '@tanstack/react-start'
import { toast } from 'sonner'
import { Download, MoreVertical, PlusIcon, Upload } from 'lucide-react'
import type { SortingState } from '@tanstack/react-table'
import type {
  Account,
  Backlink,
  BacklinksSortBy,
  Category,
  PriceType,
  SortOrder,
} from '@/types'
import type {
  ColumnFilters,
  FilterChangeHandlers,
} from '@/components/backlinks/columns'
import type { BacklinkImportItem } from '@/schemas'
import { usePageHeader } from '@/components/dashboard/PageHeaderContext'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Pagination } from '@/components/ui/pagination'
import { BacklinksTable } from '@/components/backlinks/BacklinksTable'
import { BacklinkForm } from '@/components/backlinks/BacklinkForm'
import { DeleteBacklinkDialog } from '@/components/backlinks/DeleteBacklinkDialog'
import { ImportBacklinksDialog } from '@/components/backlinks/ImportBacklinksDialog'
import {
  createBacklinkFn,
  deleteBacklinkFn,
  exportBacklinksFn,
  getBacklinkProjectCountFn,
  importBacklinksFn,
  listBacklinksFn,
  updateBacklinkFn,
} from '@/server/backlinks'

export const Route = createFileRoute('/dashboard/library')({
  component: LibraryPage,
  loader: async () => {
    const backlinksData = await listBacklinksFn({
      data: { page: 1, limit: 20 },
    })
    return { backlinksData }
  },
})

const initialColumnFilters: ColumnFilters = {
  category: [],
  priceType: [],
  dofollow: [],
  account: [],
}

const initialSorting: SortingState = [{ id: 'createdAt', desc: true }]

function LibraryPage() {
  const { backlinksData: initialData } = Route.useLoaderData()
  const { setHeader } = usePageHeader()

  // State
  const [backlinks, setBacklinks] = useState(initialData.items)
  const [page, setPage] = useState(initialData.page)
  const [totalPages, setTotalPages] = useState(initialData.totalPages)
  const [search, setSearch] = useState('')
  const [columnFilters, setColumnFilters] =
    useState<ColumnFilters>(initialColumnFilters)
  const [sorting, setSorting] = useState<SortingState>(initialSorting)
  const [isLoading, setIsLoading] = useState(false)

  // Dialog state
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingBacklink, setEditingBacklink] = useState<Backlink | null>(null)
  const [isFormLoading, setIsFormLoading] = useState(false)

  // Delete dialog state
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [deletingBacklink, setDeletingBacklink] = useState<Backlink | null>(
    null,
  )
  const [deleteProjectCount, setDeleteProjectCount] = useState(0)
  const [isDeleteLoading, setIsDeleteLoading] = useState(false)

  // Import/Export state
  const [isImportOpen, setIsImportOpen] = useState(false)
  const [isExporting, setIsExporting] = useState(false)

  // Server functions
  const listBacklinks = useServerFn(listBacklinksFn)
  const createBacklink = useServerFn(createBacklinkFn)
  const updateBacklink = useServerFn(updateBacklinkFn)
  const deleteBacklink = useServerFn(deleteBacklinkFn)
  const getBacklinkProjectCount = useServerFn(getBacklinkProjectCountFn)
  const exportBacklinks = useServerFn(exportBacklinksFn)
  const importBacklinks = useServerFn(importBacklinksFn)

  // Fetch backlinks with current filters and sorting
  const fetchBacklinks = useCallback(
    async (
      newPage = page,
      newSearch = search,
      newColumnFilters = columnFilters,
      newSorting = sorting,
    ) => {
      setIsLoading(true)
      // Convert SortingState to server params
      const sortBy: BacklinksSortBy =
        newSorting.length > 0
          ? (newSorting[0].id as BacklinksSortBy)
          : 'createdAt'
      const sortOrder: SortOrder =
        newSorting.length > 0 && newSorting[0].desc ? 'desc' : 'asc'
      try {
        const result = await listBacklinks({
          data: {
            page: newPage,
            limit: 20,
            search: newSearch || undefined,
            category:
              newColumnFilters.category.length === 1
                ? newColumnFilters.category[0]
                : undefined,
            categories:
              newColumnFilters.category.length > 1
                ? newColumnFilters.category
                : undefined,
            priceType:
              newColumnFilters.priceType.length === 1
                ? newColumnFilters.priceType[0]
                : undefined,
            priceTypes:
              newColumnFilters.priceType.length > 1
                ? newColumnFilters.priceType
                : undefined,
            dofollow:
              newColumnFilters.dofollow.length === 1
                ? newColumnFilters.dofollow[0]
                : undefined,
            account:
              newColumnFilters.account.length === 1
                ? newColumnFilters.account[0]
                : undefined,
            accounts:
              newColumnFilters.account.length > 1
                ? newColumnFilters.account
                : undefined,
            sortBy,
            sortOrder,
          },
        })
        setBacklinks(result.items)
        setPage(result.page)
        setTotalPages(result.totalPages)
      } catch (error) {
        console.error('Failed to fetch backlinks:', error)
        toast.error('Failed to fetch backlinks')
      } finally {
        setIsLoading(false)
      }
    },
    [page, search, columnFilters, sorting, listBacklinks],
  )

  // Handle search change
  const handleSearchChange = useCallback(
    (newSearch: string) => {
      setSearch(newSearch)
      fetchBacklinks(1, newSearch, columnFilters, sorting)
    },
    [fetchBacklinks, columnFilters, sorting],
  )

  // Filter change handlers for column headers
  const filterHandlers: FilterChangeHandlers = {
    onCategoryChange: useCallback(
      (values: Array<Category>) => {
        const newFilters = { ...columnFilters, category: values }
        setColumnFilters(newFilters)
        fetchBacklinks(1, search, newFilters, sorting)
      },
      [columnFilters, fetchBacklinks, search, sorting],
    ),
    onPriceTypeChange: useCallback(
      (values: Array<PriceType>) => {
        const newFilters = { ...columnFilters, priceType: values }
        setColumnFilters(newFilters)
        fetchBacklinks(1, search, newFilters, sorting)
      },
      [columnFilters, fetchBacklinks, search, sorting],
    ),
    onDofollowChange: useCallback(
      (values: Array<boolean>) => {
        const newFilters = { ...columnFilters, dofollow: values }
        setColumnFilters(newFilters)
        fetchBacklinks(1, search, newFilters, sorting)
      },
      [columnFilters, fetchBacklinks, search, sorting],
    ),
    onAccountChange: useCallback(
      (values: Array<Account>) => {
        const newFilters = { ...columnFilters, account: values }
        setColumnFilters(newFilters)
        fetchBacklinks(1, search, newFilters, sorting)
      },
      [columnFilters, fetchBacklinks, search, sorting],
    ),
  }

  // Handle sorting changes from table headers
  const handleSortingChange = useCallback(
    (updaterOrValue: SortingState | ((prev: SortingState) => SortingState)) => {
      const newSorting =
        typeof updaterOrValue === 'function'
          ? updaterOrValue(sorting)
          : updaterOrValue
      setSorting(newSorting)
      fetchBacklinks(1, search, columnFilters, newSorting)
    },
    [fetchBacklinks, search, columnFilters, sorting],
  )

  // Handle page change
  const handlePageChange = useCallback(
    (newPage: number) => {
      fetchBacklinks(newPage, search, columnFilters, sorting)
    },
    [fetchBacklinks, search, columnFilters, sorting],
  )

  // Handle add backlink
  const handleAddClick = () => {
    setEditingBacklink(null)
    setIsFormOpen(true)
  }

  // Handle export
  const handleExport = async () => {
    setIsExporting(true)
    try {
      const data = await exportBacklinks()
      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: 'application/json',
      })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `backlinks-${new Date().toISOString().split('T')[0]}.json`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
      toast.success('Backlinks exported successfully')
    } catch (error) {
      console.error('Export failed:', error)
      toast.error('Failed to export backlinks')
    } finally {
      setIsExporting(false)
    }
  }

  // Handle import
  const handleImport = async (backlinksData: Array<BacklinkImportItem>) => {
    const result = await importBacklinks({ data: { backlinks: backlinksData } })
    if (result.success > 0) {
      await fetchBacklinks(page, search, columnFilters, sorting)
    }
    return result
  }

  // Set page header
  useEffect(() => {
    setHeader({
      title: 'Backlink Library',
      actions: (
        <div className="flex items-center gap-2">
          <Button onClick={handleAddClick}>
            <PlusIcon className="h-4 w-4" />
            Add Backlink
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setIsImportOpen(true)}>
                <Upload className="h-4 w-4 mr-2" />
                Import JSON
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleExport} disabled={isExporting}>
                <Download className="h-4 w-4 mr-2" />
                {isExporting ? 'Exporting...' : 'Export JSON'}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      ),
    })

    return () => {
      setHeader(null)
    }
  }, [setHeader, isExporting])

  // Handle edit backlink
  const handleEdit = (backlink: Backlink) => {
    setEditingBacklink(backlink)
    setIsFormOpen(true)
  }

  // Handle form submit
  const handleFormSubmit = async (data: {
    url: string
    title: string
    dr?: number | null
    traffic?: number | null
    category?: Category | null
    price?: number | null
    priceType: PriceType
    dofollow: boolean
    account: Account
    notes?: string | null
  }) => {
    setIsFormLoading(true)
    try {
      if (editingBacklink) {
        await updateBacklink({
          data: { id: editingBacklink.id, ...data },
        })
        toast.success('Backlink updated successfully')
      } else {
        await createBacklink({ data })
        toast.success('Backlink added successfully')
      }
      setIsFormOpen(false)
      // Refresh the list
      await fetchBacklinks(page, search, columnFilters, sorting)
    } catch (error) {
      console.error('Failed to save backlink:', error)
      toast.error('Failed to save backlink')
    } finally {
      setIsFormLoading(false)
    }
  }

  // Handle delete click
  const handleDeleteClick = async (backlink: Backlink) => {
    setDeletingBacklink(backlink)
    setIsDeleteLoading(true)
    try {
      const count = await getBacklinkProjectCount({ data: backlink.id })
      setDeleteProjectCount(count)
      setIsDeleteOpen(true)
    } catch (error) {
      console.error('Failed to get project count:', error)
      setDeleteProjectCount(0)
      setIsDeleteOpen(true)
    } finally {
      setIsDeleteLoading(false)
    }
  }

  // Handle delete confirm
  const handleDeleteConfirm = async () => {
    if (!deletingBacklink) return

    setIsDeleteLoading(true)
    try {
      await deleteBacklink({ data: deletingBacklink.id })
      toast.success('Backlink deleted successfully')
      setIsDeleteOpen(false)
      setDeletingBacklink(null)
      // Refresh the list
      await fetchBacklinks(page, search, columnFilters, sorting)
    } catch (error) {
      console.error('Failed to delete backlink:', error)
      toast.error('Failed to delete backlink')
    } finally {
      setIsDeleteLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Search */}
      <div className="flex items-center">
        <Input
          type="search"
          placeholder="Search..."
          className="w-[200px]"
          value={search}
          onChange={(e) => handleSearchChange(e.target.value)}
        />
      </div>

      {/* Table */}
      <BacklinksTable
        backlinks={backlinks}
        onEdit={handleEdit}
        onDelete={handleDeleteClick}
        isLoading={isLoading}
        sorting={sorting}
        onSortingChange={handleSortingChange}
        filters={columnFilters}
        filterHandlers={filterHandlers}
      />

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center">
          <Pagination
            page={page}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />
        </div>
      )}

      {/* Add/Edit Form Dialog */}
      <BacklinkForm
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        onSubmit={handleFormSubmit}
        backlink={editingBacklink}
        isLoading={isFormLoading}
      />

      {/* Delete Confirmation Dialog */}
      <DeleteBacklinkDialog
        open={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        onConfirm={handleDeleteConfirm}
        backlinkTitle={deletingBacklink?.title ?? ''}
        projectCount={deleteProjectCount}
        isLoading={isDeleteLoading}
      />

      {/* Import Dialog */}
      <ImportBacklinksDialog
        open={isImportOpen}
        onOpenChange={setIsImportOpen}
        onImport={handleImport}
      />
    </div>
  )
}
