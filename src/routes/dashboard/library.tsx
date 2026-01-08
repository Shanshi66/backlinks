import { useCallback, useEffect, useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { useServerFn } from '@tanstack/react-start'
import { toast } from 'sonner'
import { PlusIcon } from 'lucide-react'
import type { SortingState } from '@tanstack/react-table'
import type {
  Account,
  Backlink,
  BacklinksSortBy,
  Category,
  PriceType,
  SortOrder,
} from '@/types'
import type { BacklinksFiltersType } from '@/components/backlinks/BacklinksFilters'
import { usePageHeader } from '@/components/dashboard/PageHeaderContext'
import { Button } from '@/components/ui/button'
import { Pagination } from '@/components/ui/pagination'
import { BacklinksTable } from '@/components/backlinks/BacklinksTable'
import { BacklinksFilters } from '@/components/backlinks/BacklinksFilters'
import { BacklinkForm } from '@/components/backlinks/BacklinkForm'
import { DeleteBacklinkDialog } from '@/components/backlinks/DeleteBacklinkDialog'
import {
  createBacklinkFn,
  deleteBacklinkFn,
  getBacklinkProjectCountFn,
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

const initialFilters: BacklinksFiltersType = {
  search: '',
  category: undefined,
  priceType: undefined,
  dofollow: undefined,
  account: undefined,
}

const initialSorting: SortingState = [{ id: 'createdAt', desc: true }]

function LibraryPage() {
  const { backlinksData: initialData } = Route.useLoaderData()
  const { setHeader } = usePageHeader()

  // State
  const [backlinks, setBacklinks] = useState(initialData.items)
  const [total, setTotal] = useState(initialData.total)
  const [page, setPage] = useState(initialData.page)
  const [totalPages, setTotalPages] = useState(initialData.totalPages)
  const [filters, setFilters] = useState<BacklinksFiltersType>(initialFilters)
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

  // Server functions
  const listBacklinks = useServerFn(listBacklinksFn)
  const createBacklink = useServerFn(createBacklinkFn)
  const updateBacklink = useServerFn(updateBacklinkFn)
  const deleteBacklink = useServerFn(deleteBacklinkFn)
  const getBacklinkProjectCount = useServerFn(getBacklinkProjectCountFn)

  // Fetch backlinks with current filters and sorting
  const fetchBacklinks = useCallback(
    async (newPage = page, newFilters = filters, newSorting = sorting) => {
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
            search: newFilters.search || undefined,
            category: newFilters.category || undefined,
            priceType: newFilters.priceType || undefined,
            dofollow: newFilters.dofollow,
            account: newFilters.account || undefined,
            sortBy,
            sortOrder,
          },
        })
        setBacklinks(result.items)
        setTotal(result.total)
        setPage(result.page)
        setTotalPages(result.totalPages)
      } catch (error) {
        console.error('Failed to fetch backlinks:', error)
        toast.error('Failed to fetch backlinks')
      } finally {
        setIsLoading(false)
      }
    },
    [page, filters, sorting, listBacklinks],
  )

  // Handle filter changes with debounce for search
  const handleFiltersChange = useCallback(
    (newFilters: BacklinksFiltersType) => {
      setFilters(newFilters)
      // Reset to page 1 when filters change
      fetchBacklinks(1, newFilters, sorting)
    },
    [fetchBacklinks, sorting],
  )

  // Handle sorting changes from table headers
  const handleSortingChange = useCallback(
    (updaterOrValue: SortingState | ((prev: SortingState) => SortingState)) => {
      const newSorting =
        typeof updaterOrValue === 'function'
          ? updaterOrValue(sorting)
          : updaterOrValue
      setSorting(newSorting)
      fetchBacklinks(1, filters, newSorting)
    },
    [fetchBacklinks, filters, sorting],
  )

  // Handle page change
  const handlePageChange = useCallback(
    (newPage: number) => {
      fetchBacklinks(newPage, filters, sorting)
    },
    [fetchBacklinks, filters, sorting],
  )

  // Handle add backlink
  const handleAddClick = () => {
    setEditingBacklink(null)
    setIsFormOpen(true)
  }

  // Set page header
  useEffect(() => {
    setHeader({
      title: 'Backlink Library',
      subtitle: `${total} backlink${total !== 1 ? 's' : ''} in total`,
      actions: (
        <Button onClick={handleAddClick}>
          <PlusIcon className="h-4 w-4" />
          Add Backlink
        </Button>
      ),
    })

    return () => {
      setHeader(null)
    }
  }, [setHeader, total])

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
      await fetchBacklinks(page, filters, sorting)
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
      await fetchBacklinks(page, filters, sorting)
    } catch (error) {
      console.error('Failed to delete backlink:', error)
      toast.error('Failed to delete backlink')
    } finally {
      setIsDeleteLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Filters */}
      <BacklinksFilters
        filters={filters}
        onFiltersChange={handleFiltersChange}
      />

      {/* Table */}
      <BacklinksTable
        backlinks={backlinks}
        onEdit={handleEdit}
        onDelete={handleDeleteClick}
        isLoading={isLoading}
        sorting={sorting}
        onSortingChange={handleSortingChange}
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
    </div>
  )
}
