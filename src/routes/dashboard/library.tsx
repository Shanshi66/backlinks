import { useCallback, useEffect, useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { useServerFn } from '@tanstack/react-start'
import { toast } from 'sonner'
import { PlusIcon } from 'lucide-react'
import type { Backlink } from '@/db/schema'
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
  listCategoriesFn,
  updateBacklinkFn,
} from '@/server/backlinks'

export const Route = createFileRoute('/dashboard/library')({
  component: LibraryPage,
  loader: async () => {
    const [backlinksData, categories] = await Promise.all([
      listBacklinksFn({ data: { page: 1, limit: 20 } }),
      listCategoriesFn(),
    ])
    return { backlinksData, categories }
  },
})

type Filters = {
  search: string
  category: string
  drMin: string
  drMax: string
  priceMin: string
  priceMax: string
  sortBy: 'dr' | 'price' | 'createdAt' | 'title'
  sortOrder: 'asc' | 'desc'
}

const initialFilters: Filters = {
  search: '',
  category: '',
  drMin: '',
  drMax: '',
  priceMin: '',
  priceMax: '',
  sortBy: 'createdAt',
  sortOrder: 'desc',
}

function LibraryPage() {
  const { backlinksData: initialData, categories: initialCategories } =
    Route.useLoaderData()
  const { setHeader } = usePageHeader()

  // State
  const [backlinks, setBacklinks] = useState(initialData.items)
  const [total, setTotal] = useState(initialData.total)
  const [page, setPage] = useState(initialData.page)
  const [totalPages, setTotalPages] = useState(initialData.totalPages)
  const [categories, setCategories] = useState(initialCategories)
  const [filters, setFilters] = useState<Filters>(initialFilters)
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
  const listCategories = useServerFn(listCategoriesFn)
  const createBacklink = useServerFn(createBacklinkFn)
  const updateBacklink = useServerFn(updateBacklinkFn)
  const deleteBacklink = useServerFn(deleteBacklinkFn)
  const getBacklinkProjectCount = useServerFn(getBacklinkProjectCountFn)

  // Fetch backlinks with current filters
  const fetchBacklinks = useCallback(
    async (newPage = page, newFilters = filters) => {
      setIsLoading(true)
      try {
        const result = await listBacklinks({
          data: {
            page: newPage,
            limit: 20,
            search: newFilters.search || undefined,
            category: newFilters.category || undefined,
            drMin: newFilters.drMin
              ? parseInt(newFilters.drMin, 10)
              : undefined,
            drMax: newFilters.drMax
              ? parseInt(newFilters.drMax, 10)
              : undefined,
            priceMin: newFilters.priceMin
              ? parseFloat(newFilters.priceMin)
              : undefined,
            priceMax: newFilters.priceMax
              ? parseFloat(newFilters.priceMax)
              : undefined,
            sortBy: newFilters.sortBy,
            sortOrder: newFilters.sortOrder,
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
    [page, filters, listBacklinks],
  )

  // Handle filter changes with debounce for search
  const handleFiltersChange = useCallback(
    (newFilters: Filters) => {
      setFilters(newFilters)
      // Reset to page 1 when filters change
      fetchBacklinks(1, newFilters)
    },
    [fetchBacklinks],
  )

  // Handle page change
  const handlePageChange = useCallback(
    (newPage: number) => {
      fetchBacklinks(newPage, filters)
    },
    [fetchBacklinks, filters],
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
          <PlusIcon className="h-4 w-4 mr-2" />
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
    category?: string | null
    price?: number | null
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
      // Refresh the list and categories
      await Promise.all([fetchBacklinks(page, filters), refreshCategories()])
    } catch (error) {
      console.error('Failed to save backlink:', error)
      toast.error('Failed to save backlink')
    } finally {
      setIsFormLoading(false)
    }
  }

  // Refresh categories
  const refreshCategories = async () => {
    try {
      const newCategories = await listCategories()
      setCategories(newCategories)
    } catch (error) {
      console.error('Failed to refresh categories:', error)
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
      // Refresh the list and categories
      await Promise.all([fetchBacklinks(page, filters), refreshCategories()])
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
        categories={categories}
      />

      {/* Table */}
      <BacklinksTable
        backlinks={backlinks}
        onEdit={handleEdit}
        onDelete={handleDeleteClick}
        isLoading={isLoading}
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
