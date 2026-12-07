import { forwardRef, type InputHTMLAttributes } from 'react'

import { cn } from '@/lib/utils'

const fieldClass =
  'flex h-10 w-full rounded-md border border-border bg-card px-3 text-sm outline-none ring-primary focus-visible:ring-2 disabled:cursor-not-allowed disabled:opacity-50'

/** Input das telas públicas — cópia do Helper. */
export const AuthInput = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => <input ref={ref} className={cn(fieldClass, className)} {...props} />,
)
AuthInput.displayName = 'AuthInput'
