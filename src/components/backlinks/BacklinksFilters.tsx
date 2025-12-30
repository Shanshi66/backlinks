import { XIcon } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

type SortBy = 'dr' | 'price' | 'createdAt' | 'title'
type SortOrder = 'asc' | 'desc'

type Filters = {
  search: string
  category: string
  drMin: string
  drMax: string
  priceMin: string
  priceMax: string
  sortBy: SortBy
  sortOrder: SortOrder
}

type Props = {
  filters: Filters
  onFiltersChange: (filters: Filters) => void
  categories: Array<string>
}

export function BacklinksFilters({
  filters,
  onFiltersChange,
  categories,
}: Props) {
  const handleChange = <TKey extends keyof Filters>(
    key: TKey,
    value: Filters[TKey],
  ) => {
    onFiltersChange({ ...filters, [key]: value })
  }

  const handleReset = () => {
    onFiltersChange({
      search: '',
      category: '',
      drMin: '',
      drMax: '',
      priceMin: '',
      priceMax: '',
      sortBy: 'createdAt',
      sortOrder: 'desc',
    })
  }

  const hasActiveFilters =
    filters.search ||
    filters.category ||
    filters.drMin ||
    filters.drMax ||
    filters.priceMin ||
    filters.priceMax ||
    filters.sortBy !== 'createdAt' ||
    filters.sortOrder !== 'desc'

  return (
    <div className="space-y-4 rounded-lg border border-border bg-card p-4">
      {/* Search and Sort Row */}
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex-1 min-w-[200px]">
          <Input
            type="search"
            placeholder="Search by URL or title..."
            value={filters.search}
            onChange={(e) => handleChange('search', e.target.value)}
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Sort by:</span>
          <Select
            value={filters.sortBy}
            onValueChange={(value: SortBy) => handleChange('sortBy', value)}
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

          <Select
            value={filters.sortOrder}
            onValueChange={(value: SortOrder) =>
              handleChange('sortOrder', value)
            }
          >
            <SelectTrigger className="w-[100px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="desc">Desc</SelectItem>
              <SelectItem value="asc">Asc</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Filters Row */}
      <div className="flex flex-wrap items-center gap-4">
        {/* Category */}
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Category:</span>
          <Select
            value={filters.category || 'all'}
            onValueChange={(value) =>
              handleChange('category', value === 'all' ? '' : value)
            }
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
        </div>

        {/* DR Range */}
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">DR:</span>
          <Input
            type="number"
            min="0"
            max="100"
            placeholder="Min"
            className="w-[70px]"
            value={filters.drMin}
            onChange={(e) => handleChange('drMin', e.target.value)}
          />
          <span className="text-muted-foreground">-</span>
          <Input
            type="number"
            min="0"
            max="100"
            placeholder="Max"
            className="w-[70px]"
            value={filters.drMax}
            onChange={(e) => handleChange('drMax', e.target.value)}
          />
        </div>

        {/* Price Range */}
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Price:</span>
          <Input
            type="number"
            min="0"
            step="0.01"
            placeholder="Min"
            className="w-[80px]"
            value={filters.priceMin}
            onChange={(e) => handleChange('priceMin', e.target.value)}
          />
          <span className="text-muted-foreground">-</span>
          <Input
            type="number"
            min="0"
            step="0.01"
            placeholder="Max"
            className="w-[80px]"
            value={filters.priceMax}
            onChange={(e) => handleChange('priceMax', e.target.value)}
          />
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
