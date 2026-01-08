import { useEffect } from 'react'
import { useForm } from '@tanstack/react-form'
import type { Account, Backlink, Category, PriceType } from '@/types'
import { backlinks } from '@/db/schema'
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
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field'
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
    traffic?: number | null
    category?: Category | null
    price?: number | null
    priceType: PriceType
    dofollow: boolean
    account: Account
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
      traffic: '' as string | number,
      category: '',
      price: '' as string | number,
      priceType: 'Free',
      dofollow: false,
      account: 'optional' as Account,
      notes: '',
    },
    onSubmit: async ({ value }) => {
      const parsed = backlinkFormSchema.parse(value)
      await onSubmit({
        url: parsed.url,
        title: parsed.title,
        dr: parsed.dr ?? null,
        traffic: parsed.traffic ?? null,
        category: parsed.category ?? null,
        price: parsed.price ?? null,
        priceType: parsed.priceType,
        dofollow: parsed.dofollow,
        account: parsed.account,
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
        form.setFieldValue('traffic', backlink.traffic.toString())
        form.setFieldValue('category', backlink.category ?? '')
        form.setFieldValue('price', backlink.price?.toString() ?? '')
        form.setFieldValue('priceType', backlink.priceType)
        form.setFieldValue('dofollow', backlink.dofollow === 1)
        form.setFieldValue('account', backlink.account)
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

          <FieldGroup className="py-4">
            {/* URL Field */}
            <form.Field name="url">
              {(field) => (
                <Field>
                  <FieldLabel htmlFor="url" required>
                    URL
                  </FieldLabel>
                  <Input
                    id="url"
                    type="url"
                    placeholder="https://example.com"
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                    onBlur={field.handleBlur}
                  />
                  <FieldDescription>
                    The full URL of the backlink source
                  </FieldDescription>
                </Field>
              )}
            </form.Field>

            {/* Title Field */}
            <form.Field name="title">
              {(field) => (
                <Field>
                  <FieldLabel htmlFor="title" required>
                    Title
                  </FieldLabel>
                  <Input
                    id="title"
                    placeholder="Backlink title"
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                    onBlur={field.handleBlur}
                  />
                </Field>
              )}
            </form.Field>

            {/* DR and Category Row */}
            <div className="grid grid-cols-2 gap-4">
              <form.Field name="dr">
                {(field) => (
                  <Field>
                    <FieldLabel htmlFor="dr">DR (0-100)</FieldLabel>
                    <Input
                      id="dr"
                      type="number"
                      min="0"
                      max="100"
                      placeholder="50"
                      value={field.state.value}
                      onChange={(e) => field.handleChange(e.target.value)}
                      onBlur={field.handleBlur}
                    />
                  </Field>
                )}
              </form.Field>

              <form.Field name="category">
                {(field) => (
                  <Field>
                    <FieldLabel htmlFor="category">Category</FieldLabel>
                    <Select
                      value={field.state.value || ''}
                      onValueChange={(value) =>
                        field.handleChange(value as Category)
                      }
                    >
                      <SelectTrigger id="category">
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {backlinks.category.enumValues.map((cat) => (
                          <SelectItem key={cat} value={cat}>
                            {cat}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </Field>
                )}
              </form.Field>
            </div>

            {/* Traffic Field */}
            <form.Field name="traffic">
              {(field) => (
                <Field>
                  <FieldLabel htmlFor="traffic">Traffic</FieldLabel>
                  <Input
                    id="traffic"
                    type="number"
                    min="0"
                    placeholder="0"
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                    onBlur={field.handleBlur}
                  />
                </Field>
              )}
            </form.Field>

            {/* Price and Price Type Row */}
            <div className="grid grid-cols-2 gap-4">
              <form.Field name="price">
                {(field) => (
                  <Field>
                    <FieldLabel htmlFor="price">Price ($)</FieldLabel>
                    <Input
                      id="price"
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="0.00"
                      value={field.state.value}
                      onChange={(e) => field.handleChange(e.target.value)}
                      onBlur={field.handleBlur}
                    />
                  </Field>
                )}
              </form.Field>

              <form.Field name="priceType">
                {(field) => (
                  <Field>
                    <FieldLabel htmlFor="priceType" required>
                      Price Type
                    </FieldLabel>
                    <Select
                      value={field.state.value}
                      onValueChange={(value) =>
                        field.handleChange(value as PriceType)
                      }
                    >
                      <SelectTrigger id="priceType">
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Free">Free</SelectItem>
                        <SelectItem value="Mixed">Mixed</SelectItem>
                        <SelectItem value="Paid">Paid</SelectItem>
                      </SelectContent>
                    </Select>
                  </Field>
                )}
              </form.Field>
            </div>

            {/* Dofollow and Account Row */}
            <div className="grid grid-cols-2 gap-4">
              <form.Field name="dofollow">
                {(field) => (
                  <Field>
                    <FieldLabel htmlFor="dofollow">Dofollow</FieldLabel>
                    <Select
                      value={field.state.value ? 'yes' : 'no'}
                      onValueChange={(value) =>
                        field.handleChange(value === 'yes')
                      }
                    >
                      <SelectTrigger id="dofollow">
                        <SelectValue placeholder="Select" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="no">No</SelectItem>
                        <SelectItem value="yes">Yes</SelectItem>
                      </SelectContent>
                    </Select>
                  </Field>
                )}
              </form.Field>

              <form.Field name="account">
                {(field) => (
                  <Field>
                    <FieldLabel htmlFor="account" required>
                      Account
                    </FieldLabel>
                    <Select
                      value={field.state.value}
                      onValueChange={(value) =>
                        field.handleChange(value as Account)
                      }
                    >
                      <SelectTrigger id="account">
                        <SelectValue placeholder="Select" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="optional">Optional</SelectItem>
                        <SelectItem value="required">Required</SelectItem>
                      </SelectContent>
                    </Select>
                  </Field>
                )}
              </form.Field>
            </div>

            {/* Notes Field */}
            <form.Field name="notes">
              {(field) => (
                <Field>
                  <FieldLabel htmlFor="notes">Notes</FieldLabel>
                  <textarea
                    id="notes"
                    className="border-input placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 min-h-[80px] w-full rounded-md border bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:ring-[3px]"
                    placeholder="Additional notes..."
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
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
