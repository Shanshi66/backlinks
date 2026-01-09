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
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field'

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
    validators: {
      onSubmit: ({ value }) => {
        const result = projectFormSchema.safeParse(value)
        if (!result.success) {
          const fieldErrors: Record<string, string> = {}
          for (const issue of result.error.issues) {
            const field = issue.path[0] as string
            fieldErrors[field] = issue.message
          }
          return fieldErrors
        }
        return undefined
      },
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

          <FieldGroup className="py-4">
            {/* Name */}
            <form.Field name="name">
              {(field) => (
                <Field>
                  <FieldLabel htmlFor="name" required>
                    Project Name
                  </FieldLabel>
                  <Input
                    id="name"
                    placeholder="My Website"
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                    onBlur={field.handleBlur}
                    autoFocus
                  />
                  <FieldError
                    errors={(
                      field.state.meta.errors as unknown as Array<string>
                    ).filter(Boolean)}
                  />
                </Field>
              )}
            </form.Field>

            {/* Domain */}
            <form.Field name="domain">
              {(field) => (
                <Field>
                  <FieldLabel htmlFor="domain">Website Domain</FieldLabel>
                  <Input
                    id="domain"
                    placeholder="example.com"
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                    onBlur={field.handleBlur}
                  />
                  <FieldDescription>
                    Optional. Enter without http:// or https://
                  </FieldDescription>
                  <FieldError
                    errors={(
                      field.state.meta.errors as unknown as Array<string>
                    ).filter(Boolean)}
                  />
                </Field>
              )}
            </form.Field>
          </FieldGroup>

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
