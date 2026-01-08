import { createColumnHelper } from '@tanstack/react-table'
import {
  CheckIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  ChevronsUpDownIcon,
  ExternalLinkIcon,
  PencilIcon,
  TrashIcon,
} from 'lucide-react'
import type { Column } from '@tanstack/react-table'
import type { Backlink } from '@/db/schema'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

function SortableHeader({
  column,
  title,
}: {
  column: Column<Backlink>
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

const columnHelper = createColumnHelper<Backlink>()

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
  columnHelper.accessor('title', {
    header: ({ column }) => <SortableHeader column={column} title="Name" />,
    meta: { className: 'text-center' },
    enableSorting: true,
    cell: ({ row }) => (
      <a
        href={row.original.url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center justify-center gap-1 font-medium text-primary hover:underline"
        title={row.original.url}
      >
        {row.original.title}
        <ExternalLinkIcon className="h-3 w-3 shrink-0" />
      </a>
    ),
  }),
  columnHelper.accessor('dr', {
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
  columnHelper.accessor('traffic', {
    header: ({ column }) => <SortableHeader column={column} title="Traffic" />,
    meta: { className: 'text-center' },
    enableSorting: true,
    cell: ({ getValue }) => (
      <div className="text-center">{formatTraffic(getValue())}</div>
    ),
  }),
  columnHelper.accessor('price', {
    header: ({ column }) => <SortableHeader column={column} title="Price" />,
    meta: { className: 'text-center' },
    enableSorting: true,
    cell: ({ getValue }) => (
      <div className="text-center">{formatPrice(getValue())}</div>
    ),
  }),
  columnHelper.accessor('priceType', {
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
  columnHelper.accessor('dofollow', {
    header: 'Dofollow',
    meta: { className: 'text-center' },
    enableSorting: false,
    cell: ({ getValue }) => {
      const dofollow = getValue()
      return (
        <div className="text-center">
          <Badge
            variant="outline"
            className={
              dofollow
                ? 'text-green-600 border-green-600'
                : 'text-gray-500 border-gray-500'
            }
          >
            {dofollow ? 'Yes' : 'No'}
          </Badge>
        </div>
      )
    },
  }),
  columnHelper.accessor('account', {
    header: 'Account',
    meta: { className: 'text-center' },
    enableSorting: false,
    cell: ({ getValue }) => {
      const account = getValue()
      return (
        <div className="text-center">
          <Badge
            variant="outline"
            className={
              account === 'required'
                ? 'text-yellow-600 border-yellow-600'
                : 'text-gray-500 border-gray-500'
            }
          >
            {account === 'required' ? 'Required' : 'Optional'}
          </Badge>
        </div>
      )
    },
  }),
  columnHelper.accessor('category', {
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
    cell: ({ row }) => (
      <div className="flex items-center justify-center gap-1">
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
