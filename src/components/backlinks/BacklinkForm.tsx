import { useEffect } from 'react'
import { useForm } from '@tanstack/react-form'
import type { Backlink, PriceType } from '@/types'
import { backlinkFormSchema } from '@/schemas'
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (data: {
    url: string
    title: string
    dr?: number | null
    category?: string | null
    price?: number | null
    priceType: PriceType
    notes?: string | null
  }) => Promise<void>
  backlink?: Backlink | null
  isLoading?: boolean
}

export function BacklinkForm({
  open,
  onOpenChange,
  onSubmit,
  backlink,
  isLoading = false,
}: Props) {
  const isEditing = !!backlink

  const form = useForm({
    defaultValues: {
      url: '',
      title: '',
      dr: '' as string | number,
      category: '',
      price: '' as string | number,
      priceType: 'Free',
      notes: '',
    },
    onSubmit: async ({ value }) => {
      const parsed = backlinkFormSchema.parse(value)
      await onSubmit({
        url: parsed.url,
        title: parsed.title,
        dr: parsed.dr ?? null,
        category: parsed.category ?? null,
        price: parsed.price ?? null,
        priceType: parsed.priceType,
        notes: parsed.notes ?? null,
      })
    },
  })

  // Reset form when dialog opens/closes or backlink changes
  useEffect(() => {
    if (open) {
      if (backlink) {
        form.reset()
        form.setFieldValue('url', backlink.url)
        form.setFieldValue('title', backlink.title)
        form.setFieldValue('dr', backlink.dr?.toString() ?? '')
        form.setFieldValue('category', backlink.category ?? '')
        form.setFieldValue('price', backlink.price?.toString() ?? '')
        form.setFieldValue('priceType', backlink.priceType)
        form.setFieldValue('notes', backlink.notes ?? '')
      } else {
        form.reset()
      }
    }
  }, [open, backlink, form])

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    e.stopPropagation()
    form.handleSubmit()
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <form onSubmit={handleFormSubmit}>
          <DialogHeader>
            <DialogTitle>
              {isEditing ? 'Edit Backlink' : 'Add Backlink'}
            </DialogTitle>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            {/* URL Field */}
            <form.Field
              name="url"
              validators={{
                onBlur: ({ value }) => {
                  if (!value.trim()) return 'URL is required'
                  try {
                    new URL(value)
                    return undefined
                  } catch {
                    return 'Please enter a valid URL'
                  }
                },
              }}
            >
              {(field) => (
                <div className="grid gap-2">
                  <Label htmlFor="url">
                    URL <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="url"
                    type="url"
                    placeholder="https://example.com"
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
                </div>
              )}
            </form.Field>

            {/* Title Field */}
            <form.Field
              name="title"
              validators={{
                onBlur: ({ value }) => {
                  if (!value.trim()) return 'Title is required'
                  if (value.length > 200)
                    return 'Title must be 200 characters or less'
                  return undefined
                },
              }}
            >
              {(field) => (
                <div className="grid gap-2">
                  <Label htmlFor="title">
                    Title <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="title"
                    placeholder="Backlink title"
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
                </div>
              )}
            </form.Field>

            {/* DR and Category Row */}
            <div className="grid grid-cols-2 gap-4">
              <form.Field
                name="dr"
                validators={{
                  onBlur: ({ value }) => {
                    if (value === '') return undefined
                    const num =
                      typeof value === 'string' ? parseInt(value, 10) : value
                    if (isNaN(num) || num < 0 || num > 100) {
                      return 'DR must be between 0 and 100'
                    }
                    return undefined
                  },
                }}
              >
                {(field) => (
                  <div className="grid gap-2">
                    <Label htmlFor="dr">DR (0-100)</Label>
                    <Input
                      id="dr"
                      type="number"
                      min="0"
                      max="100"
                      placeholder="50"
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
                  </div>
                )}
              </form.Field>

              <form.Field
                name="category"
                validators={{
                  onBlur: ({ value }) => {
                    if (value && value.length > 50) {
                      return 'Category must be 50 characters or less'
                    }
                    return undefined
                  },
                }}
              >
                {(field) => (
                  <div className="grid gap-2">
                    <Label htmlFor="category">Category</Label>
                    <Input
                      id="category"
                      placeholder="e.g., Tech, Health"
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
                  </div>
                )}
              </form.Field>
            </div>

            {/* Price and Price Type Row */}
            <div className="grid grid-cols-2 gap-4">
              <form.Field
                name="price"
                validators={{
                  onBlur: ({ value }) => {
                    if (value === '') return undefined
                    const num =
                      typeof value === 'string' ? parseFloat(value) : value
                    if (isNaN(num) || num < 0) {
                      return 'Price must be a non-negative number'
                    }
                    return undefined
                  },
                }}
              >
                {(field) => (
                  <div className="grid gap-2">
                    <Label htmlFor="price">Price ($)</Label>
                    <Input
                      id="price"
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="0.00"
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
                  </div>
                )}
              </form.Field>

              <form.Field
                name="priceType"
                validators={{
                  onBlur: ({ value }) => {
                    if (!value) return 'Price type is required'
                    return undefined
                  },
                }}
              >
                {(field) => (
                  <div className="grid gap-2">
                    <Label htmlFor="priceType">
                      Price Type <span className="text-destructive">*</span>
                    </Label>
                    <Select
                      value={field.state.value}
                      onValueChange={(value) =>
                        field.handleChange(value as PriceType)
                      }
                    >
                      <SelectTrigger
                        id="priceType"
                        aria-invalid={field.state.meta.errors.length > 0}
                      >
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Free">Free</SelectItem>
                        <SelectItem value="Mixed">Mixed</SelectItem>
                        <SelectItem value="Paid">Paid</SelectItem>
                      </SelectContent>
                    </Select>
                    {field.state.meta.errors.length > 0 && (
                      <p className="text-sm text-destructive">
                        {field.state.meta.errors.join(', ')}
                      </p>
                    )}
                  </div>
                )}
              </form.Field>
            </div>

            {/* Notes Field */}
            <form.Field name="notes">
              {(field) => (
                <div className="grid gap-2">
                  <Label htmlFor="notes">Notes</Label>
                  <textarea
                    id="notes"
                    className="border-input placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 min-h-[80px] w-full rounded-md border bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:ring-[3px]"
                    placeholder="Additional notes..."
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                  />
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
                      : 'Add Backlink'}
                </Button>
              )}
            </form.Subscribe>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
