import {
  CheckIcon,
  ExternalLinkIcon,
  SkipForwardIcon,
  UndoIcon,
} from 'lucide-react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

type ProjectBacklink = {
  id: string
  projectId: string
  backlinkId: string
  status: 'PENDING' | 'SUBMITTED' | 'SKIPPED'
  submittedAt: string | null
  submittedUrl: string | null
  backlink: {
    id: string
    url: string
    title: string
    dr: number | null
    category: string | null
    price: number | null
  }
}

type Props = {
  backlinks: Array<ProjectBacklink>
  onStatusChange: (
    backlinkId: string,
    status: 'PENDING' | 'SUBMITTED' | 'SKIPPED',
  ) => void
  isLoading?: boolean
  isUpdating?: string | null
}

export function ProjectBacklinksTable({
  backlinks,
  onStatusChange,
  isLoading,
  isUpdating,
}: Props) {
  if (isLoading) {
    return (
      <div className="rounded-lg border border-border bg-card p-8 text-center">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    )
  }

  if (backlinks.length === 0) {
    return (
      <div className="rounded-lg border border-border bg-card p-8 text-center">
        <p className="text-muted-foreground">
          No backlinks found matching your filters.
        </p>
      </div>
    )
  }

  const formatPrice = (price: number | null) => {
    if (price === null) return '-'
    return `$${price.toFixed(2)}`
  }

  const truncateUrl = (url: string, maxLength = 35) => {
    if (url.length <= maxLength) return url
    return url.substring(0, maxLength) + '...'
  }

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return '-'
    return new Date(dateStr).toLocaleDateString()
  }

  const getStatusBadge = (status: string) => {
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

  return (
    <div className="rounded-lg border border-border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[220px]">URL</TableHead>
            <TableHead>Title</TableHead>
            <TableHead className="w-[60px] text-center">DR</TableHead>
            <TableHead className="w-[100px]">Category</TableHead>
            <TableHead className="w-[80px] text-right">Price</TableHead>
            <TableHead className="w-[100px] text-center">Status</TableHead>
            <TableHead className="w-[100px]">Submitted</TableHead>
            <TableHead className="w-[130px] text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {backlinks.map((pb) => {
            const isItemUpdating = isUpdating === pb.backlinkId
            return (
              <TableRow key={pb.id}>
                <TableCell>
                  <a
                    href={pb.backlink.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-primary hover:underline"
                    title={pb.backlink.url}
                  >
                    {truncateUrl(pb.backlink.url)}
                    <ExternalLinkIcon className="h-3 w-3 flex-shrink-0" />
                  </a>
                </TableCell>
                <TableCell className="font-medium">
                  {pb.backlink.title}
                </TableCell>
                <TableCell className="text-center">
                  {pb.backlink.dr !== null ? (
                    <span
                      className={
                        pb.backlink.dr >= 70
                          ? 'font-medium text-green-600 dark:text-green-400'
                          : pb.backlink.dr >= 40
                            ? 'text-yellow-600 dark:text-yellow-400'
                            : ''
                      }
                    >
                      {pb.backlink.dr}
                    </span>
                  ) : (
                    '-'
                  )}
                </TableCell>
                <TableCell>
                  {pb.backlink.category ? (
                    <Badge variant="secondary">{pb.backlink.category}</Badge>
                  ) : (
                    '-'
                  )}
                </TableCell>
                <TableCell className="text-right">
                  {formatPrice(pb.backlink.price)}
                </TableCell>
                <TableCell className="text-center">
                  {getStatusBadge(pb.status)}
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {formatDate(pb.submittedAt)}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-1">
                    {pb.status === 'PENDING' && (
                      <>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={() =>
                            onStatusChange(pb.backlinkId, 'SUBMITTED')
                          }
                          title="Mark as Submitted"
                          disabled={isItemUpdating}
                          className="text-green-600 hover:text-green-600"
                        >
                          <CheckIcon className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={() =>
                            onStatusChange(pb.backlinkId, 'SKIPPED')
                          }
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
                        onClick={() =>
                          onStatusChange(pb.backlinkId, 'PENDING')
                        }
                        title="Reset to Pending"
                        disabled={isItemUpdating}
                      >
                        <UndoIcon className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}
