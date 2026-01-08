import { useCallback, useState } from 'react'
import { AlertCircle, CheckCircle2, FileJson, Upload } from 'lucide-react'
import type { BacklinkImportItem } from '@/schemas'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { backlinkImportSchema } from '@/schemas'

type ImportResult = {
  success: number
  skipped: number
  failed: number
  errors: Array<string>
}

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  onImport: (backlinks: Array<BacklinkImportItem>) => Promise<ImportResult>
}

type ImportState =
  | { status: 'idle' }
  | { status: 'validating' }
  | { status: 'preview'; data: Array<BacklinkImportItem>; filename: string }
  | { status: 'error'; message: string; details?: Array<string> }
  | { status: 'importing' }
  | { status: 'complete'; result: ImportResult }

export function ImportBacklinksDialog({ open, onOpenChange, onImport }: Props) {
  const [state, setState] = useState<ImportState>({ status: 'idle' })

  const handleFileSelect = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (!file) return

      setState({ status: 'validating' })

      try {
        const text = await file.text()
        const json = JSON.parse(text)

        // Validate with Zod
        const result = backlinkImportSchema.safeParse(json)

        if (!result.success) {
          const errors = result.error.issues.map(
            (issue) => `${issue.path.join('.')}: ${issue.message}`,
          )
          setState({
            status: 'error',
            message: 'Invalid JSON format',
            details: errors.slice(0, 5),
          })
          return
        }

        setState({
          status: 'preview',
          data: result.data,
          filename: file.name,
        })
      } catch (error) {
        setState({
          status: 'error',
          message:
            error instanceof SyntaxError
              ? 'Invalid JSON syntax'
              : 'Failed to read file',
        })
      }

      // Reset file input
      e.target.value = ''
    },
    [],
  )

  const handleImport = useCallback(async () => {
    if (state.status !== 'preview') return

    setState({ status: 'importing' })

    try {
      const result = await onImport(state.data)
      setState({ status: 'complete', result })
    } catch {
      setState({
        status: 'error',
        message: 'Import failed. Please try again.',
      })
    }
  }, [state, onImport])

  const handleClose = useCallback(() => {
    setState({ status: 'idle' })
    onOpenChange(false)
  }, [onOpenChange])

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Import Backlinks</DialogTitle>
          <DialogDescription>
            Upload a JSON file containing backlinks to import.
          </DialogDescription>
        </DialogHeader>

        <div className="py-4">
          {state.status === 'idle' && (
            <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer hover:bg-accent/50 transition-colors">
              <Upload className="h-8 w-8 text-muted-foreground mb-2" />
              <span className="text-sm text-muted-foreground">
                Click to select JSON file
              </span>
              <input
                type="file"
                accept=".json,application/json"
                className="hidden"
                onChange={handleFileSelect}
              />
            </label>
          )}

          {state.status === 'validating' && (
            <div className="flex items-center justify-center h-32">
              <span className="text-muted-foreground">Validating...</span>
            </div>
          )}

          {state.status === 'preview' && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 p-3 bg-accent/30 rounded-lg">
                <FileJson className="h-5 w-5 text-primary" />
                <span className="text-sm font-medium">{state.filename}</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Found <strong>{state.data.length}</strong> backlink
                {state.data.length !== 1 ? 's' : ''} to import. They will be
                auto-synced to all existing projects.
              </p>
            </div>
          )}

          {state.status === 'error' && (
            <div className="space-y-2">
              <div className="flex items-start gap-2 p-3 bg-destructive/10 rounded-lg">
                <AlertCircle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-destructive">
                    {state.message}
                  </p>
                  {state.details && (
                    <ul className="mt-2 text-xs text-muted-foreground space-y-1">
                      {state.details.map((detail, i) => (
                        <li key={i}>{detail}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
              <Button
                variant="outline"
                className="w-full"
                onClick={() => setState({ status: 'idle' })}
              >
                Try Again
              </Button>
            </div>
          )}

          {state.status === 'importing' && (
            <div className="flex items-center justify-center h-32">
              <span className="text-muted-foreground">
                Importing backlinks...
              </span>
            </div>
          )}

          {state.status === 'complete' && (
            <div className="space-y-3">
              <div className="flex items-start gap-2 p-3 bg-green-500/10 rounded-lg">
                <CheckCircle2 className="h-5 w-5 text-green-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-green-600">
                    Import completed
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {state.result.success} imported
                    {state.result.skipped > 0 &&
                      `, ${state.result.skipped} skipped (duplicate URL)`}
                    {state.result.failed > 0 &&
                      `, ${state.result.failed} failed`}
                  </p>
                </div>
              </div>
              {state.result.errors.length > 0 && (
                <div className="text-xs text-destructive space-y-1 max-h-24 overflow-y-auto">
                  {state.result.errors.slice(0, 5).map((err, i) => (
                    <p key={i}>{err}</p>
                  ))}
                  {state.result.errors.length > 5 && (
                    <p>...and {state.result.errors.length - 5} more errors</p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose}>
            {state.status === 'complete' ? 'Close' : 'Cancel'}
          </Button>
          {state.status === 'preview' && (
            <Button onClick={handleImport}>
              Import {state.data.length} Backlink
              {state.data.length !== 1 ? 's' : ''}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
