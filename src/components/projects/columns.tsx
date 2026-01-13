import { createColumnHelper } from '@tanstack/react-table'
import {
  CheckIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  ChevronsUpDownIcon,
  ClockIcon,
  ExternalLinkIcon,
  FilterIcon,
  SkipForwardIcon,
  UndoIcon,
  XIcon,
} from 'lucide-react'
import type { Column } from '@tanstack/react-table'
import type { Account, Category, PriceType, Status } from '@/types'
import { cn } from '@/lib/utils'
import { backlinks } from '@/db/schema'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

function SortableHeader<T>({
  column,
  title,
}: {
  column: Column<T>
  title: string
}) {
  const sorted = column.getIsSorted()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex items-center justify-center gap-1 cursor-pointer hover:text-foreground transition-colors outline-none mx-auto">
        <span>{title}</span>
        {!sorted && (
          <ChevronsUpDownIcon className="h-4 w-4 text-muted-foreground" />
        )}
        {sorted === 'asc' && <ChevronUpIcon className="h-4 w-4" />}
        {sorted === 'desc' && <ChevronDownIcon className="h-4 w-4" />}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="center">
        <DropdownMenuItem
          onClick={() =>
            sorted === 'asc'
              ? column.clearSorting()
              : column.toggleSorting(false)
          }
        >
          <ChevronUpIcon className="h-4 w-4" />
          Asc
          {sorted === 'asc' && <CheckIcon className="h-4 w-4 ml-auto" />}
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() =>
            sorted === 'desc'
              ? column.clearSorting()
              : column.toggleSorting(true)
          }
        >
          <ChevronDownIcon className="h-4 w-4" />
          Desc
          {sorted === 'desc' && <CheckIcon className="h-4 w-4 ml-auto" />}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function FilterableHeader<T extends string | boolean>({
  title,
  options,
  selectedValues,
  onFilterChange,
}: {
  title: string
  options: Array<{ value: T; label: string }>
  selectedValues: Array<T>
  onFilterChange: (values: Array<T>) => void
}) {
  const hasActiveFilters = selectedValues.length > 0

  const handleCheckedChange = (value: T, checked: boolean) => {
    if (checked) {
      onFilterChange([...selectedValues, value])
    } else {
      onFilterChange(selectedValues.filter((v) => v !== value))
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex items-center justify-center gap-1 cursor-pointer hover:text-foreground transition-colors outline-none mx-auto">
        <span>{title}</span>
        <FilterIcon
          className={cn(
            'h-3 w-3',
            hasActiveFilters ? 'text-primary' : 'text-muted-foreground',
          )}
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="center">
        {options.map((option) => (
          <DropdownMenuCheckboxItem
            key={String(option.value)}
            checked={selectedValues.includes(option.value)}
            onCheckedChange={(checked) =>
              handleCheckedChange(option.value, checked === true)
            }
          >
            {option.label}
          </DropdownMenuCheckboxItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export type ColumnFilters = {
  status: Array<Status>
  category: Array<Category>
  priceType: Array<PriceType>
  dofollow: Array<boolean>
  account: Array<Account>
}

export type FilterChangeHandlers = {
  onStatusChange: (values: Array<Status>) => void
  onCategoryChange: (values: Array<Category>) => void
  onPriceTypeChange: (values: Array<PriceType>) => void
  onDofollowChange: (values: Array<boolean>) => void
  onAccountChange: (values: Array<Account>) => void
}

export type ProjectBacklinkItem = {
  id: string
  projectId: string
  backlinkId: string
  status: Status
  submittedAt: string | null
  submittedUrl: string | null
  backlink: {
    id: string
    url: string
    title: string
    dr: number | null
    traffic: number | null
    category: Category | null
    price: number | null
    priceType: PriceType
    dofollow: number
    account: Account
    failCount: number
  }
}

const columnHelper = createColumnHelper<ProjectBacklinkItem>()

const formatPrice = (price: number | null) => {
  if (price === null) return '-'
  return `$${price.toFixed(2)}`
}

const getStatusBadge = (status: Status) => {
  switch (status) {
    case 'PENDING':
      return (
        <Badge variant="outline" className="text-yellow-600">
          Pending
        </Badge>
      )
    case 'WAITING':
      return (
        <Badge variant="outline" className="text-blue-600 border-blue-600">
          Waiting
        </Badge>
      )
    case 'SUBMITTED':
      return (
        <Badge variant="default" className="bg-green-600">
          Submitted
        </Badge>
      )
    case 'SKIPPED':
      return (
        <Badge variant="secondary" className="text-muted-foreground">
          Skipped
        </Badge>
      )
    case 'FAILED':
      return (
        <Badge variant="outline" className="text-red-600 border-red-600">
          Failed
        </Badge>
      )
    default:
      return <Badge variant="outline">{status}</Badge>
  }
}

const getPriceTypeBadgeClassName = (priceType: string) => {
  switch (priceType) {
    case 'Free':
      return 'text-green-600 border-green-600'
    case 'Mixed':
      return 'text-yellow-600 border-yellow-600'
    case 'Paid':
      return 'text-red-600 border-red-600'
    default:
      return ''
  }
}

const getDrClassName = (dr: number | null) => {
  if (dr === null) return ''
  if (dr >= 70) return 'font-medium text-green-600 dark:text-green-400'
  if (dr >= 40) return 'text-yellow-600 dark:text-yellow-400'
  return ''
}

const formatTraffic = (traffic: number | null) => {
  if (traffic === null || isNaN(traffic)) return '0'
  if (traffic < 1000) return traffic.toString()
  if (traffic < 1_000_000)
    return `${(traffic / 1000).toFixed(1).replace(/\.0$/, '')}K`
  if (traffic < 1_000_000_000)
    return `${(traffic / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`
  return `${(traffic / 1_000_000_000).toFixed(1).replace(/\.0$/, '')}B`
}

export const createProjectBacklinksColumns = (
  onStatusChange: (backlinkId: string, status: Status) => void,
  isUpdating: string | null,
  filters: ColumnFilters,
  filterHandlers: FilterChangeHandlers,
) => [
  columnHelper.accessor('backlink.title', {
    id: 'title',
    header: ({ column }) => <SortableHeader column={column} title="Name" />,
    meta: { className: 'text-center' },
    enableSorting: true,
    cell: ({ row }) => (
      <a
        href={row.original.backlink.url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center justify-center gap-1 font-medium text-primary hover:underline"
        title={row.original.backlink.url}
      >
        {row.original.backlink.title}
        <ExternalLinkIcon className="h-3 w-3 shrink-0" />
      </a>
    ),
  }),
  columnHelper.accessor('backlink.dr', {
    id: 'dr',
    header: ({ column }) => <SortableHeader column={column} title="DR" />,
    meta: { className: 'text-center' },
    enableSorting: true,
    cell: ({ getValue }) => {
      const dr = getValue()
      return (
        <div className="text-center">
          {dr !== null ? <span className={getDrClassName(dr)}>{dr}</span> : '-'}
        </div>
      )
    },
  }),
  columnHelper.accessor('backlink.traffic', {
    id: 'traffic',
    header: ({ column }) => <SortableHeader column={column} title="Traffic" />,
    meta: { className: 'text-center' },
    enableSorting: true,
    cell: ({ getValue }) => (
      <div className="text-center">{formatTraffic(getValue())}</div>
    ),
  }),
  columnHelper.accessor('backlink.price', {
    id: 'price',
    header: ({ column }) => <SortableHeader column={column} title="Price" />,
    meta: { className: 'text-center' },
    enableSorting: true,
    cell: ({ getValue }) => (
      <div className="text-center">{formatPrice(getValue())}</div>
    ),
  }),
  columnHelper.accessor('backlink.priceType', {
    id: 'priceType',
    header: () => (
      <FilterableHeader
        title="Price Type"
        options={[
          { value: 'Free' as PriceType, label: 'Free' },
          { value: 'Mixed' as PriceType, label: 'Mixed' },
          { value: 'Paid' as PriceType, label: 'Paid' },
        ]}
        selectedValues={filters.priceType}
        onFilterChange={filterHandlers.onPriceTypeChange}
      />
    ),
    meta: { className: 'text-center' },
    enableSorting: false,
    cell: ({ getValue }) => (
      <div className="text-center">
        <Badge
          variant="outline"
          className={getPriceTypeBadgeClassName(getValue())}
        >
          {getValue()}
        </Badge>
      </div>
    ),
  }),
  columnHelper.accessor('status', {
    id: 'status',
    header: () => (
      <FilterableHeader
        title="Status"
        options={[
          { value: 'PENDING' as Status, label: 'Pending' },
          { value: 'WAITING' as Status, label: 'Waiting' },
          { value: 'SUBMITTED' as Status, label: 'Submitted' },
          { value: 'SKIPPED' as Status, label: 'Skipped' },
          { value: 'FAILED' as Status, label: 'Failed' },
        ]}
        selectedValues={filters.status}
        onFilterChange={filterHandlers.onStatusChange}
      />
    ),
    meta: { className: 'text-center' },
    enableSorting: false,
    cell: ({ getValue }) => (
      <div className="text-center">{getStatusBadge(getValue())}</div>
    ),
  }),
  columnHelper.accessor('backlink.category', {
    id: 'category',
    header: () => (
      <FilterableHeader
        title="Category"
        options={backlinks.category.enumValues.map((cat) => ({
          value: cat,
          label: cat,
        }))}
        selectedValues={filters.category}
        onFilterChange={filterHandlers.onCategoryChange}
      />
    ),
    meta: { className: 'text-center' },
    enableSorting: false,
    cell: ({ getValue }) => {
      const category = getValue()
      return (
        <div className="text-center">
          {category ? <Badge variant="secondary">{category}</Badge> : '-'}
        </div>
      )
    },
  }),
  columnHelper.accessor((row) => row.backlink.dofollow, {
    id: 'dofollow',
    header: () => (
      <FilterableHeader
        title="Dofollow"
        options={[
          { value: true, label: 'Yes' },
          { value: false, label: 'No' },
        ]}
        selectedValues={filters.dofollow}
        onFilterChange={filterHandlers.onDofollowChange}
      />
    ),
    meta: { className: 'text-center' },
    enableSorting: false,
    cell: ({ getValue }) => {
      const dofollow = getValue()
      return (
        <div className="text-center">
          <Badge
            variant="outline"
            className={
              dofollow === 1
                ? 'text-green-600 border-green-600'
                : 'text-muted-foreground'
            }
          >
            {dofollow === 1 ? 'Yes' : 'No'}
          </Badge>
        </div>
      )
    },
  }),
  columnHelper.accessor((row) => row.backlink.account, {
    id: 'account',
    header: () => (
      <FilterableHeader
        title="Account"
        options={[
          { value: 'required' as Account, label: 'Required' },
          { value: 'optional' as Account, label: 'Optional' },
        ]}
        selectedValues={filters.account}
        onFilterChange={filterHandlers.onAccountChange}
      />
    ),
    meta: { className: 'text-center' },
    enableSorting: false,
    cell: ({ getValue }) => {
      const account = getValue()
      return (
        <div className="text-center">
          <Badge
            variant="outline"
            className={
              account === 'required' ? 'text-orange-600 border-orange-600' : ''
            }
          >
            {account === 'required' ? 'Required' : 'Optional'}
          </Badge>
        </div>
      )
    },
  }),
  columnHelper.accessor((row) => row.backlink.failCount, {
    id: 'failCount',
    header: ({ column }) => <SortableHeader column={column} title="Fails" />,
    meta: { className: 'text-center' },
    enableSorting: true,
    cell: ({ getValue }) => {
      const failCount = getValue()
      return (
        <div className="text-center">
          {failCount > 0 ? (
            <span className="text-red-600 font-medium">{failCount}</span>
          ) : (
            <span className="text-muted-foreground">0</span>
          )}
        </div>
      )
    },
  }),
  columnHelper.display({
    id: 'actions',
    meta: { className: 'text-center' },
    enableSorting: false,
    header: 'Actions',
    cell: ({ row }) => {
      const pb = row.original
      const isItemUpdating = isUpdating === pb.backlinkId
      return (
        <div className="flex items-center justify-center gap-1">
          {pb.status === 'PENDING' && (
            <>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => onStatusChange(pb.backlinkId, 'WAITING')}
                title="Mark as Waiting"
                disabled={isItemUpdating}
                className="text-blue-600 hover:text-blue-600"
              >
                <ClockIcon className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => onStatusChange(pb.backlinkId, 'SKIPPED')}
                title="Skip"
                disabled={isItemUpdating}
                className="text-muted-foreground"
              >
                <SkipForwardIcon className="h-4 w-4" />
              </Button>
            </>
          )}
          {pb.status === 'WAITING' && (
            <>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => onStatusChange(pb.backlinkId, 'SUBMITTED')}
                title="Confirm Submitted"
                disabled={isItemUpdating}
                className="text-green-600 hover:text-green-600"
              >
                <CheckIcon className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => onStatusChange(pb.backlinkId, 'FAILED')}
                title="Mark as Failed"
                disabled={isItemUpdating}
                className="text-red-600 hover:text-red-600"
              >
                <XIcon className="h-4 w-4" />
              </Button>
            </>
          )}
          {(pb.status === 'SUBMITTED' ||
            pb.status === 'SKIPPED' ||
            pb.status === 'FAILED') && (
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => onStatusChange(pb.backlinkId, 'PENDING')}
              title="Reset to Pending"
              disabled={isItemUpdating}
            >
              <UndoIcon className="h-4 w-4" />
            </Button>
          )}
        </div>
      )
    },
  }),
]
