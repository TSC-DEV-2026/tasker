import type { HTMLAttributes } from 'react'

import { cn } from '@/lib/utils'

/** Card das telas públicas — cópia do Helper. */
export function AuthCard({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('auth-space rounded-lg border border-border bg-card shadow-sm', className)} {...props} />
}

export function AuthCardHeader({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('space-y-1 p-6', className)} {...props} />
}

export function AuthCardTitle({ className, ...props }: HTMLAttributes<HTMLHeadingElement>) {
  return <h1 className={cn('text-xl font-semibold', className)} {...props} />
}

export function AuthCardContent({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('p-6 pt-0', className)} {...props} />
}
