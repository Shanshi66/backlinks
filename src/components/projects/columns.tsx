import { createColumnHelper } from '@tanstack/react-table'
import {
  CheckIcon,
  ExternalLinkIcon,
  SkipForwardIcon,
  UndoIcon,
} from 'lucide-react'
import type { PriceType, Status } from '@/types'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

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
    traffic: number
    category: string | null
    price: number | null
    priceType: PriceType
  }
}

const columnHelper = createColumnHelper<ProjectBacklinkItem>()

// Helper functions
const truncateUrl = (url: string, maxLength = 35) => {
  if (url.length <= maxLength) return url
  return url.substring(0, maxLength) + '...'
}

const formatPrice = (price: number | null) => {
  if (price === null) return '-'
  return `$${price.toFixed(2)}`
}

const formatDate = (dateStr: string | null) => {
  if (!dateStr) return '-'
  return new Date(dateStr).toLocaleDateString()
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

const formatTraffic = (traffic: number) => {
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
  columnHelper.accessor('backlink.url', {
    header: 'URL',
    size: 220,
    cell: ({ getValue }) => (
      <a
        href={getValue()}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-1 text-primary hover:underline"
        title={getValue()}
      >
        {truncateUrl(getValue())}
        <ExternalLinkIcon className="h-3 w-3 flex-shrink-0" />
      </a>
    ),
  }),
  columnHelper.accessor('backlink.title', {
    header: 'Title',
    cell: ({ getValue }) => <span className="font-medium">{getValue()}</span>,
  }),
  columnHelper.accessor('backlink.dr', {
    header: 'DR',
    size: 60,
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
    header: 'Traffic',
    size: 80,
    cell: ({ getValue }) => (
      <div className="text-right">{formatTraffic(getValue())}</div>
    ),
  }),
  columnHelper.accessor('backlink.category', {
    header: 'Category',
    size: 100,
    cell: ({ getValue }) => {
      const category = getValue()
      return category ? <Badge variant="secondary">{category}</Badge> : '-'
    },
  }),
  columnHelper.accessor('backlink.price', {
    header: 'Price',
    size: 80,
    cell: ({ getValue }) => (
      <div className="text-right">{formatPrice(getValue())}</div>
    ),
  }),
  columnHelper.accessor('backlink.priceType', {
    header: 'Price Type',
    size: 100,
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
    header: 'Status',
    size: 100,
    cell: ({ getValue }) => (
      <div className="text-center">{getStatusBadge(getValue())}</div>
    ),
  }),
  columnHelper.accessor('submittedAt', {
    header: 'Submitted',
    size: 100,
    cell: ({ getValue }) => (
      <span className="text-muted-foreground">{formatDate(getValue())}</span>
    ),
  }),
  columnHelper.display({
    id: 'actions',
    header: () => <div className="text-right">Actions</div>,
    size: 130,
    cell: ({ row }) => {
      const pb = row.original
      const isItemUpdating = isUpdating === pb.backlinkId
      return (
        <div className="flex items-center justify-end gap-1">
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
