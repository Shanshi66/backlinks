import { useEffect } from 'react'
import { useForm } from '@tanstack/react-form'
import { XIcon } from 'lucide-react'
import type { Account, Category, PriceType, Status } from '@/types'
import { backlinks } from '@/db/schema'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

export type ProjectBacklinksFiltersType = {
  search: string
  status?: Status
  category?: Category
  priceType?: PriceType
  dofollow?: boolean
  account?: Account
}

type Props = {
  filters: ProjectBacklinksFiltersType
  onFiltersChange: (filters: ProjectBacklinksFiltersType) => void
}

const defaultFilters: ProjectBacklinksFiltersType = {
  search: '',
  status: undefined,
  category: undefined,
  priceType: undefined,
  dofollow: undefined,
  account: undefined,
}

export function ProjectBacklinksFilters({ filters, onFiltersChange }: Props) {
  const form = useForm({
    defaultValues: {
      search: filters.search,
      status: filters.status || 'all',
      category: filters.category || 'all',
      priceType: filters.priceType || 'all',
      dofollow:
        filters.dofollow === undefined
          ? 'all'
          : filters.dofollow
            ? 'yes'
            : 'no',
      account: filters.account || 'all',
    },
  })

  // Sync external filter changes to form
  useEffect(() => {
    form.setFieldValue('search', filters.search)
    form.setFieldValue('status', filters.status || 'all')
    form.setFieldValue('category', filters.category || 'all')
    form.setFieldValue('priceType', filters.priceType || 'all')
    form.setFieldValue(
      'dofollow',
      filters.dofollow === undefined ? 'all' : filters.dofollow ? 'yes' : 'no',
    )
    form.setFieldValue('account', filters.account || 'all')
  }, [filters, form])

  const handleReset = () => {
    form.reset()
    form.setFieldValue('search', '')
    form.setFieldValue('status', 'all')
    form.setFieldValue('category', 'all')
    form.setFieldValue('priceType', 'all')
    form.setFieldValue('dofollow', 'all')
    form.setFieldValue('account', 'all')
    onFiltersChange(defaultFilters)
  }

  const hasActiveFilters =
    filters.search ||
    filters.status !== undefined ||
    filters.category !== undefined ||
    filters.priceType !== undefined ||
    filters.dofollow !== undefined ||
    filters.account !== undefined

  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <div className="flex flex-wrap items-center gap-4">
        {/* Search */}
        <form.Field name="search">
          {(field) => (
            <Input
              type="search"
              placeholder="Search..."
              className="w-[150px]"
              value={field.state.value}
              onChange={(e) => {
                field.handleChange(e.target.value)
                onFiltersChange({ ...filters, search: e.target.value })
              }}
            />
          )}
        </form.Field>

        {/* Status */}
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Status:</span>
          <form.Field name="status">
            {(field) => (
              <Select
                value={field.state.value}
                onValueChange={(value) => {
                  field.handleChange(value)
                  onFiltersChange({
                    ...filters,
                    status: value === 'all' ? undefined : (value as Status),
                  })
                }}
              >
                <SelectTrigger className="w-[110px]">
                  <SelectValue placeholder="All" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="PENDING">Pending</SelectItem>
                  <SelectItem value="WAITING">Waiting</SelectItem>
                  <SelectItem value="SUBMITTED">Submitted</SelectItem>
                  <SelectItem value="SKIPPED">Skipped</SelectItem>
                </SelectContent>
              </Select>
            )}
          </form.Field>
        </div>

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
                    category: value === 'all' ? undefined : (value as Category),
                  })
                }}
              >
                <SelectTrigger className="w-[130px]">
                  <SelectValue placeholder="All" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  {backlinks.category.enumValues.map((cat) => (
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
          <span className="text-sm text-muted-foreground">Price:</span>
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
                <SelectTrigger className="w-[90px]">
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

        {/* Dofollow */}
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Dofollow:</span>
          <form.Field name="dofollow">
            {(field) => (
              <Select
                value={field.state.value}
                onValueChange={(value) => {
                  field.handleChange(value)
                  onFiltersChange({
                    ...filters,
                    dofollow: value === 'all' ? undefined : value === 'yes',
                  })
                }}
              >
                <SelectTrigger className="w-[80px]">
                  <SelectValue placeholder="All" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="yes">Yes</SelectItem>
                  <SelectItem value="no">No</SelectItem>
                </SelectContent>
              </Select>
            )}
          </form.Field>
        </div>

        {/* Account */}
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Account:</span>
          <form.Field name="account">
            {(field) => (
              <Select
                value={field.state.value}
                onValueChange={(value) => {
                  field.handleChange(value)
                  onFiltersChange({
                    ...filters,
                    account: value === 'all' ? undefined : (value as Account),
                  })
                }}
              >
                <SelectTrigger className="w-[100px]">
                  <SelectValue placeholder="All" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="required">Required</SelectItem>
                  <SelectItem value="optional">Optional</SelectItem>
                </SelectContent>
              </Select>
            )}
          </form.Field>
        </div>

        {/* Reset Button */}
        {hasActiveFilters && (
          <Button variant="ghost" size="sm" onClick={handleReset}>
            <XIcon className="h-4 w-4" />
            Reset
          </Button>
        )}
      </div>
    </div>
  )
}
