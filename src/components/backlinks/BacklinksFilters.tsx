import { useEffect } from 'react'
import { useForm } from '@tanstack/react-form'
import { XIcon } from 'lucide-react'
import type { BacklinksSortBy, PriceType, SortOrder } from '@/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

export type BacklinksFiltersType = {
  search: string
  category?: string
  priceType?: PriceType
  sortBy: BacklinksSortBy
  sortOrder: SortOrder
}

type Props = {
  filters: BacklinksFiltersType
  onFiltersChange: (filters: BacklinksFiltersType) => void
  categories: Array<string>
}

const defaultFilters: BacklinksFiltersType = {
  search: '',
  category: undefined,
  priceType: undefined,
  sortBy: 'createdAt',
  sortOrder: 'desc',
}

export function BacklinksFilters({
  filters,
  onFiltersChange,
  categories,
}: Props) {
  const form = useForm({
    defaultValues: {
      search: filters.search,
      category: filters.category || 'all',
      priceType: filters.priceType || 'all',
      sortBy: filters.sortBy,
      sortOrder: filters.sortOrder,
    },
  })

  // Sync external filter changes to form
  useEffect(() => {
    form.setFieldValue('search', filters.search)
    form.setFieldValue('category', filters.category || 'all')
    form.setFieldValue('priceType', filters.priceType || 'all')
    form.setFieldValue('sortBy', filters.sortBy)
    form.setFieldValue('sortOrder', filters.sortOrder)
  }, [filters, form])

  const handleReset = () => {
    form.reset()
    form.setFieldValue('search', '')
    form.setFieldValue('category', 'all')
    form.setFieldValue('priceType', 'all')
    form.setFieldValue('sortBy', 'createdAt')
    form.setFieldValue('sortOrder', 'desc')
    onFiltersChange(defaultFilters)
  }

  const hasActiveFilters =
    filters.search ||
    filters.category !== undefined ||
    filters.priceType !== undefined ||
    filters.sortBy !== 'createdAt' ||
    filters.sortOrder !== 'desc'

  return (
    <div className="space-y-4 rounded-lg border border-border bg-card p-4">
      {/* Search and Sort Row */}
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex-1 min-w-[200px]">
          <form.Field name="search">
            {(field) => (
              <Input
                type="search"
                placeholder="Search by URL or title..."
                value={field.state.value}
                onChange={(e) => {
                  field.handleChange(e.target.value)
                  onFiltersChange({ ...filters, search: e.target.value })
                }}
              />
            )}
          </form.Field>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Sort by:</span>
          <form.Field name="sortBy">
            {(field) => (
              <Select
                value={field.state.value}
                onValueChange={(value: BacklinksSortBy) => {
                  field.handleChange(value)
                  onFiltersChange({ ...filters, sortBy: value })
                }}
              >
                <SelectTrigger className="w-[130px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="createdAt">Date Added</SelectItem>
                  <SelectItem value="title">Title</SelectItem>
                  <SelectItem value="dr">DR</SelectItem>
                  <SelectItem value="price">Price</SelectItem>
                </SelectContent>
              </Select>
            )}
          </form.Field>

          <form.Field name="sortOrder">
            {(field) => (
              <Select
                value={field.state.value}
                onValueChange={(value: SortOrder) => {
                  field.handleChange(value)
                  onFiltersChange({ ...filters, sortOrder: value })
                }}
              >
                <SelectTrigger className="w-[100px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="desc">Desc</SelectItem>
                  <SelectItem value="asc">Asc</SelectItem>
                </SelectContent>
              </Select>
            )}
          </form.Field>
        </div>
      </div>

      {/* Filters Row */}
      <div className="flex flex-wrap items-center gap-4">
        {/* Category */}
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Category:</span>
          <form.Field name="category">
            {(field) => (
              <Select
                value={field.state.value}
                onValueChange={(value) => {
                  field.handleChange(value)
                  onFiltersChange({
                    ...filters,
                    category: value === 'all' ? undefined : value,
                  })
                }}
              >
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="All" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  {categories.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </form.Field>
        </div>

        {/* Price Type */}
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Price Type:</span>
          <form.Field name="priceType">
            {(field) => (
              <Select
                value={field.state.value}
                onValueChange={(value) => {
                  field.handleChange(value)
                  onFiltersChange({
                    ...filters,
                    priceType:
                      value === 'all' ? undefined : (value as PriceType),
                  })
                }}
              >
                <SelectTrigger className="w-[120px]">
                  <SelectValue placeholder="All" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="Free">Free</SelectItem>
                  <SelectItem value="Mixed">Mixed</SelectItem>
                  <SelectItem value="Paid">Paid</SelectItem>
                </SelectContent>
              </Select>
            )}
          </form.Field>
        </div>

        {/* Reset Button */}
        {hasActiveFilters && (
          <Button variant="ghost" size="sm" onClick={handleReset}>
            <XIcon className="h-4 w-4 mr-1" />
            Reset
          </Button>
        )}
      </div>
    </div>
  )
}
