import { createColumnHelper } from '@tanstack/react-table'
import {
  CheckIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  ChevronsUpDownIcon,
  ExternalLinkIcon,
  SkipForwardIcon,
  UndoIcon,
} from 'lucide-react'
import type { Column } from '@tanstack/react-table'
import type { Category, PriceType, Status } from '@/types'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu,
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
    header: 'Price Type',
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
    header: ({ column }) => <SortableHeader column={column} title="Status" />,
    meta: { className: 'text-center' },
    enableSorting: true,
    cell: ({ getValue }) => (
      <div className="text-center">{getStatusBadge(getValue())}</div>
    ),
  }),
  columnHelper.accessor('backlink.category', {
    header: 'Category',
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
                onClick={() => onStatusChange(pb.backlinkId, 'SUBMITTED')}
                title="Mark as Submitted"
                disabled={isItemUpdating}
                className="text-green-600 hover:text-green-600"
              >
                <CheckIcon className="h-4 w-4" />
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
          {(pb.status === 'SUBMITTED' || pb.status === 'SKIPPED') && (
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
