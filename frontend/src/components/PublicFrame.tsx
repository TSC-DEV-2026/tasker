import type { ReactNode } from 'react'

import { AuthCard, AuthCardContent, AuthCardHeader, AuthCardTitle } from '@/components/auth/card'

type PublicFrameProps = {
  title: string
  children: ReactNode
}

/** Moldura das telas públicas — mesma estrutura do Helper. */
export function PublicFrame({ title, children }: PublicFrameProps) {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <AuthCard className="w-full max-w-md">
        <AuthCardHeader>
          <p className="text-sm text-muted-foreground">Tasker</p>
          <AuthCardTitle>{title}</AuthCardTitle>
        </AuthCardHeader>
        <AuthCardContent>{children}</AuthCardContent>
      </AuthCard>
    </div>
  )
}
