import * as React from 'react'
import { cn } from '@/lib/utils'
import { Label } from '@/components/ui/label'

// Field container
const Field = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn('grid gap-2', className)} {...props} />
))
Field.displayName = 'Field'

// FieldGroup for multiple fields
const FieldGroup = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn('grid gap-4', className)} {...props} />
))
FieldGroup.displayName = 'FieldGroup'

// FieldLabel with required indicator
interface FieldLabelProps extends React.ComponentPropsWithoutRef<typeof Label> {
  required?: boolean
}

const FieldLabel = React.forwardRef<HTMLLabelElement, FieldLabelProps>(
  ({ className, required, children, ...props }, ref) => (
    <Label ref={ref} className={className} {...props}>
      {children}
      {required && <span className="text-destructive ml-1">*</span>}
    </Label>
  ),
)
FieldLabel.displayName = 'FieldLabel'

// FieldDescription for helper text
const FieldDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    className={cn('text-muted-foreground text-xs', className)}
    {...props}
  />
))
FieldDescription.displayName = 'FieldDescription'

// FieldError for validation messages
interface FieldErrorProps extends React.HTMLAttributes<HTMLParagraphElement> {
  errors?: Array<string>
}

const FieldError = React.forwardRef<HTMLParagraphElement, FieldErrorProps>(
  ({ className, errors, ...props }, ref) => {
    if (!errors?.length) return null
    return (
      <p
        ref={ref}
        className={cn('text-sm text-destructive', className)}
        {...props}
      >
        {errors.join(', ')}
      </p>
    )
  },
)
FieldError.displayName = 'FieldError'

export { Field, FieldGroup, FieldLabel, FieldDescription, FieldError }
export type { FieldLabelProps, FieldErrorProps }
