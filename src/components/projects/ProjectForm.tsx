import { useEffect } from 'react'
import { useForm } from '@tanstack/react-form'
import type { Project } from '@/db/schema'
import { projectFormSchema } from '@/schemas'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (data: { name: string; domain?: string | null }) => Promise<void>
  project?: Project | null
  isLoading?: boolean
}

export function ProjectForm({
  open,
  onOpenChange,
  onSubmit,
  project,
  isLoading = false,
}: Props) {
  const isEditing = !!project

  const form = useForm({
    defaultValues: {
      name: '',
      domain: '',
    },
    onSubmit: async ({ value }) => {
      const parsed = projectFormSchema.parse(value)
      await onSubmit({
        name: parsed.name,
        domain: parsed.domain || null,
      })
    },
  })

  // Reset form when dialog opens/closes or project changes
  useEffect(() => {
    if (open) {
      if (project) {
        form.reset()
        form.setFieldValue('name', project.name)
        form.setFieldValue('domain', project.domain ?? '')
      } else {
        form.reset()
      }
    }
  }, [open, project, form])

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    e.stopPropagation()
    form.handleSubmit()
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[400px]">
        <form onSubmit={handleFormSubmit}>
          <DialogHeader>
            <DialogTitle>
              {isEditing ? 'Edit Project' : 'New Project'}
            </DialogTitle>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            {/* Name */}
            <form.Field
              name="name"
              validators={{
                onBlur: ({ value }) => {
                  if (!value.trim()) return 'Project name is required'
                  if (value.length > 100)
                    return 'Project name must be 100 characters or less'
                  return undefined
                },
              }}
            >
              {(field) => (
                <div className="grid gap-2">
                  <Label htmlFor="name">
                    Project Name <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="name"
                    placeholder="My Website"
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                    onBlur={field.handleBlur}
                    aria-invalid={field.state.meta.errors.length > 0}
                    autoFocus
                  />
                  {field.state.meta.errors.length > 0 && (
                    <p className="text-sm text-destructive">
                      {field.state.meta.errors.join(', ')}
                    </p>
                  )}
                </div>
              )}
            </form.Field>

            {/* Domain */}
            <form.Field
              name="domain"
              validators={{
                onBlur: ({ value }) => {
                  if (!value.trim()) return undefined
                  const domainPattern =
                    /^([a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,}$/
                  if (!domainPattern.test(value.trim())) {
                    return 'Please enter a valid domain (e.g., example.com)'
                  }
                  return undefined
                },
              }}
            >
              {(field) => (
                <div className="grid gap-2">
                  <Label htmlFor="domain">Website Domain</Label>
                  <Input
                    id="domain"
                    placeholder="example.com"
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                    onBlur={field.handleBlur}
                    aria-invalid={field.state.meta.errors.length > 0}
                  />
                  {field.state.meta.errors.length > 0 && (
                    <p className="text-sm text-destructive">
                      {field.state.meta.errors.join(', ')}
                    </p>
                  )}
                  <p className="text-muted-foreground text-xs">
                    Optional. Enter without http:// or https://
                  </p>
                </div>
              )}
            </form.Field>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <form.Subscribe
              selector={(state) => [state.isSubmitting, state.canSubmit]}
            >
              {([isSubmitting, canSubmit]) => (
                <Button
                  type="submit"
                  disabled={isLoading || isSubmitting || !canSubmit}
                >
                  {isLoading || isSubmitting
                    ? 'Saving...'
                    : isEditing
                      ? 'Save Changes'
                      : 'Create Project'}
                </Button>
              )}
            </form.Subscribe>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
