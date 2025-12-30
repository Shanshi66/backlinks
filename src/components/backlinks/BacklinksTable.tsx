import { ExternalLinkIcon, PencilIcon, TrashIcon } from 'lucide-react'
import type { Backlink } from '@/db/schema'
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

type Props = {
  backlinks: Array<Backlink>
  onEdit: (backlink: Backlink) => void
  onDelete: (backlink: Backlink) => void
  isLoading?: boolean
}

export function BacklinksTable({
  backlinks,
  onEdit,
  onDelete,
  isLoading,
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
          No backlinks found. Add your first backlink to get started.
        </p>
      </div>
    )
  }

  const formatPrice = (price: number | null) => {
    if (price === null) return '-'
    return `$${price.toFixed(2)}`
  }

  const truncateUrl = (url: string, maxLength = 40) => {
    if (url.length <= maxLength) return url
    return url.substring(0, maxLength) + '...'
  }

  const truncateText = (text: string | null, maxLength = 30) => {
    if (!text) return '-'
    if (text.length <= maxLength) return text
    return text.substring(0, maxLength) + '...'
  }

  return (
    <div className="rounded-lg border border-border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[250px]">URL</TableHead>
            <TableHead>Title</TableHead>
            <TableHead className="w-[60px] text-center">DR</TableHead>
            <TableHead className="w-[100px]">Category</TableHead>
            <TableHead className="w-[80px] text-right">Price</TableHead>
            <TableHead>Notes</TableHead>
            <TableHead className="w-[100px] text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {backlinks.map((backlink) => (
            <TableRow key={backlink.id}>
              <TableCell>
                <a
                  href={backlink.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-primary hover:underline"
                  title={backlink.url}
                >
                  {truncateUrl(backlink.url)}
                  <ExternalLinkIcon className="h-3 w-3 flex-shrink-0" />
                </a>
              </TableCell>
              <TableCell className="font-medium">{backlink.title}</TableCell>
              <TableCell className="text-center">
                {backlink.dr !== null ? (
                  <span
                    className={
                      backlink.dr >= 70
                        ? 'text-green-600 dark:text-green-400 font-medium'
                        : backlink.dr >= 40
                          ? 'text-yellow-600 dark:text-yellow-400'
                          : ''
                    }
                  >
                    {backlink.dr}
                  </span>
                ) : (
                  '-'
                )}
              </TableCell>
              <TableCell>
                {backlink.category ? (
                  <Badge variant="secondary">{backlink.category}</Badge>
                ) : (
                  '-'
                )}
              </TableCell>
              <TableCell className="text-right">
                {formatPrice(backlink.price)}
              </TableCell>
              <TableCell className="text-muted-foreground">
                {truncateText(backlink.notes)}
              </TableCell>
              <TableCell className="text-right">
                <div className="flex items-center justify-end gap-1">
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => onEdit(backlink)}
                    title="Edit"
                  >
                    <PencilIcon className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => onDelete(backlink)}
                    title="Delete"
                    className="text-destructive hover:text-destructive"
                  >
                    <TrashIcon className="h-4 w-4" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
