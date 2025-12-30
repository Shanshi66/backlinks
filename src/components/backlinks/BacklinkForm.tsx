import { useEffect, useState } from 'react'
import type { Backlink } from '@/db/schema'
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

type BacklinkFormData = {
  url: string
  title: string
  dr: string
  category: string
  price: string
  notes: string
}

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (data: {
    url: string
    title: string
    dr?: number | null
    category?: string | null
    price?: number | null
    notes?: string | null
  }) => Promise<void>
  backlink?: Backlink | null
  isLoading?: boolean
}

const initialFormData: BacklinkFormData = {
  url: '',
  title: '',
  dr: '',
  category: '',
  price: '',
  notes: '',
}

export function BacklinkForm({
  open,
  onOpenChange,
  onSubmit,
  backlink,
  isLoading = false,
}: Props) {
  const [formData, setFormData] = useState<BacklinkFormData>(initialFormData)
  const [errors, setErrors] = useState<Partial<BacklinkFormData>>({})

  const isEditing = !!backlink

  useEffect(() => {
    if (open) {
      if (backlink) {
        setFormData({
          url: backlink.url,
          title: backlink.title,
          dr: backlink.dr?.toString() ?? '',
          category: backlink.category ?? '',
          price: backlink.price?.toString() ?? '',
          notes: backlink.notes ?? '',
        })
      } else {
        setFormData(initialFormData)
      }
      setErrors({})
    }
  }, [open, backlink])

  const validateForm = (): boolean => {
    const newErrors: Partial<BacklinkFormData> = {}

    // URL validation
    if (!formData.url.trim()) {
      newErrors.url = 'URL is required'
    } else {
      try {
        new URL(formData.url)
      } catch {
        newErrors.url = 'Please enter a valid URL'
      }
    }

    // Title validation
    if (!formData.title.trim()) {
      newErrors.title = 'Title is required'
    } else if (formData.title.length > 200) {
      newErrors.title = 'Title must be 200 characters or less'
    }

    // DR validation
    if (formData.dr) {
      const drNum = parseInt(formData.dr, 10)
      if (isNaN(drNum) || drNum < 0 || drNum > 100) {
        newErrors.dr = 'DR must be between 0 and 100'
      }
    }

    // Category validation
    if (formData.category && formData.category.length > 50) {
      newErrors.category = 'Category must be 50 characters or less'
    }

    // Price validation
    if (formData.price) {
      const priceNum = parseFloat(formData.price)
      if (isNaN(priceNum) || priceNum < 0) {
        newErrors.price = 'Price must be a non-negative number'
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
      url: formData.url.trim(),
      title: formData.title.trim(),
      dr: formData.dr ? parseInt(formData.dr, 10) : null,
      category: formData.category.trim() || null,
      price: formData.price ? parseFloat(formData.price) : null,
      notes: formData.notes.trim() || null,
    })
  }

  const handleChange = (field: keyof BacklinkFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }))
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>
              {isEditing ? 'Edit Backlink' : 'Add Backlink'}
            </DialogTitle>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            {/* URL */}
            <div className="grid gap-2">
              <Label htmlFor="url">
                URL <span className="text-destructive">*</span>
              </Label>
              <Input
                id="url"
                type="url"
                placeholder="https://example.com"
                value={formData.url}
                onChange={(e) => handleChange('url', e.target.value)}
                aria-invalid={!!errors.url}
              />
              {errors.url && (
                <p className="text-sm text-destructive">{errors.url}</p>
              )}
            </div>

            {/* Title */}
            <div className="grid gap-2">
              <Label htmlFor="title">
                Title <span className="text-destructive">*</span>
              </Label>
              <Input
                id="title"
                placeholder="Backlink title"
                value={formData.title}
                onChange={(e) => handleChange('title', e.target.value)}
                aria-invalid={!!errors.title}
              />
              {errors.title && (
                <p className="text-sm text-destructive">{errors.title}</p>
              )}
            </div>

            {/* DR and Category */}
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="dr">DR (0-100)</Label>
                <Input
                  id="dr"
                  type="number"
                  min="0"
                  max="100"
                  placeholder="50"
                  value={formData.dr}
                  onChange={(e) => handleChange('dr', e.target.value)}
                  aria-invalid={!!errors.dr}
                />
                {errors.dr && (
                  <p className="text-sm text-destructive">{errors.dr}</p>
                )}
              </div>

              <div className="grid gap-2">
                <Label htmlFor="category">Category</Label>
                <Input
                  id="category"
                  placeholder="e.g., Tech, Health"
                  value={formData.category}
                  onChange={(e) => handleChange('category', e.target.value)}
                  aria-invalid={!!errors.category}
                />
                {errors.category && (
                  <p className="text-sm text-destructive">{errors.category}</p>
                )}
              </div>
            </div>

            {/* Price */}
            <div className="grid gap-2">
              <Label htmlFor="price">Price ($)</Label>
              <Input
                id="price"
                type="number"
                min="0"
                step="0.01"
                placeholder="0.00"
                value={formData.price}
                onChange={(e) => handleChange('price', e.target.value)}
                aria-invalid={!!errors.price}
              />
              {errors.price && (
                <p className="text-sm text-destructive">{errors.price}</p>
              )}
            </div>

            {/* Notes */}
            <div className="grid gap-2">
              <Label htmlFor="notes">Notes</Label>
              <textarea
                id="notes"
                className="border-input placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 min-h-[80px] w-full rounded-md border bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:ring-[3px]"
                placeholder="Additional notes..."
                value={formData.notes}
                onChange={(e) => handleChange('notes', e.target.value)}
              />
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
                  : 'Add Backlink'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
