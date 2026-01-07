import { createColumnHelper } from '@tanstack/react-table'
import { ExternalLinkIcon, PencilIcon, TrashIcon } from 'lucide-react'
import type { Backlink } from '@/db/schema'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

const columnHelper = createColumnHelper<Backlink>()

// Helper functions
const truncateUrl = (url: string, maxLength = 40) => {
  if (url.length <= maxLength) return url
  return url.substring(0, maxLength) + '...'
}

const truncateText = (text: string | null, maxLength = 30) => {
  if (!text) return '-'
  if (text.length <= maxLength) return text
  return text.substring(0, maxLength) + '...'
}

const formatPrice = (price: number | null) => {
  if (price === null) return '-'
  return `$${price.toFixed(2)}`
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
  if (dr >= 70) return 'text-green-600 dark:text-green-400 font-medium'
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

export const createBacklinksColumns = (
  onEdit: (backlink: Backlink) => void,
  onDelete: (backlink: Backlink) => void,
) => [
  columnHelper.accessor('url', {
    header: 'URL',
    size: 250,
    cell: ({ getValue }) => (
      <a
        href={getValue()}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-1 text-primary hover:underline"
        title={getValue()}
      >
        {truncateUrl(getValue())}
        <ExternalLinkIcon className="h-3 w-3 shrink-0" />
      </a>
    ),
  }),
  columnHelper.accessor('title', {
    header: 'Title',
    cell: ({ getValue }) => <span className="font-medium">{getValue()}</span>,
  }),
  columnHelper.accessor('dr', {
    header: 'DR',
    size: 60,
    meta: { className: 'text-center' },
    cell: ({ getValue }) => {
      const dr = getValue()
      return (
        <div className="text-center">
          {dr !== null ? <span className={getDrClassName(dr)}>{dr}</span> : '-'}
        </div>
      )
    },
  }),
  columnHelper.accessor('traffic', {
    header: 'Traffic',
    size: 80,
    cell: ({ getValue }) => (
      <div className="text-right">{formatTraffic(getValue())}</div>
    ),
  }),
  columnHelper.accessor('category', {
    header: 'Category',
    size: 100,
    cell: ({ getValue }) => {
      const category = getValue()
      return category ? <Badge variant="secondary">{category}</Badge> : '-'
    },
  }),
  columnHelper.accessor('price', {
    header: 'Price',
    size: 80,
    cell: ({ getValue }) => (
      <div className="text-right">{formatPrice(getValue())}</div>
    ),
  }),
  columnHelper.accessor('priceType', {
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
  columnHelper.accessor('notes', {
    header: 'Notes',
    cell: ({ getValue }) => (
      <span className="text-muted-foreground">{truncateText(getValue())}</span>
    ),
  }),
  columnHelper.display({
    id: 'actions',
    header: () => <div className="text-right">Actions</div>,
    size: 100,
    cell: ({ row }) => (
      <div className="flex items-center justify-end gap-1">
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => onEdit(row.original)}
          title="Edit"
        >
          <PencilIcon className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => onDelete(row.original)}
          title="Delete"
          className="text-destructive hover:text-destructive"
        >
          <TrashIcon className="h-4 w-4" />
        </Button>
      </div>
    ),
  }),
]
