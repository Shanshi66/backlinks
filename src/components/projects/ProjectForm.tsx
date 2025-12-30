import { useEffect, useState } from 'react'
import type { Project } from '@/db/schema'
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

type ProjectFormData = {
  name: string
  domain: string
}

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (data: { name: string; domain?: string | null }) => Promise<void>
  project?: Project | null
  isLoading?: boolean
}

const initialFormData: ProjectFormData = {
  name: '',
  domain: '',
}

export function ProjectForm({
  open,
  onOpenChange,
  onSubmit,
  project,
  isLoading = false,
}: Props) {
  const [formData, setFormData] = useState<ProjectFormData>(initialFormData)
  const [errors, setErrors] = useState<Partial<ProjectFormData>>({})

  const isEditing = !!project

  useEffect(() => {
    if (open) {
      if (project) {
        setFormData({
          name: project.name,
          domain: project.domain ?? '',
        })
      } else {
        setFormData(initialFormData)
      }
      setErrors({})
    }
  }, [open, project])

  const validateForm = (): boolean => {
    const newErrors: Partial<ProjectFormData> = {}

    // Name validation
    if (!formData.name.trim()) {
      newErrors.name = 'Project name is required'
    } else if (formData.name.length > 100) {
      newErrors.name = 'Project name must be 100 characters or less'
    }

    // Domain validation (optional but must be valid if provided)
    if (formData.domain.trim()) {
      // Simple domain validation - should match common domain patterns
      const domainPattern =
        /^([a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,}$/
      if (!domainPattern.test(formData.domain.trim())) {
        newErrors.domain = 'Please enter a valid domain (e.g., example.com)'
      }
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    await onSubmit({
      name: formData.name.trim(),
      domain: formData.domain.trim() || null,
    })
  }

  const handleChange = (field: keyof ProjectFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }))
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[400px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>
              {isEditing ? 'Edit Project' : 'New Project'}
            </DialogTitle>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            {/* Name */}
            <div className="grid gap-2">
              <Label htmlFor="name">
                Project Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="name"
                placeholder="My Website"
                value={formData.name}
                onChange={(e) => handleChange('name', e.target.value)}
                aria-invalid={!!errors.name}
                autoFocus
              />
              {errors.name && (
                <p className="text-sm text-destructive">{errors.name}</p>
              )}
            </div>

            {/* Domain */}
            <div className="grid gap-2">
              <Label htmlFor="domain">Website Domain</Label>
              <Input
                id="domain"
                placeholder="example.com"
                value={formData.domain}
                onChange={(e) => handleChange('domain', e.target.value)}
                aria-invalid={!!errors.domain}
              />
              {errors.domain && (
                <p className="text-sm text-destructive">{errors.domain}</p>
              )}
              <p className="text-muted-foreground text-xs">
                Optional. Enter without http:// or https://
              </p>
            </div>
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
            <Button type="submit" disabled={isLoading}>
              {isLoading
                ? 'Saving...'
                : isEditing
                  ? 'Save Changes'
                  : 'Create Project'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
