import { forwardRef, type LabelHTMLAttributes } from 'react'

import { cn } from '@/lib/utils'

/** Label das telas públicas — cópia do Helper. */
export const AuthLabel = forwardRef<HTMLLabelElement, LabelHTMLAttributes<HTMLLabelElement>>(
  ({ className, ...props }, ref) => (
    <label ref={ref} className={cn('block text-sm font-medium', className)} {...props} />
  ),
)
AuthLabel.displayName = 'AuthLabel'
