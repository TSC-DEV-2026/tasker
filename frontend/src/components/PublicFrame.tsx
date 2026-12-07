import type { ReactNode } from 'react'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

type PublicFrameProps = {
  title: string
  children: ReactNode
}

export function PublicFrame({ title, children }: PublicFrameProps) {
  return (
    <div className="flex min-h-svh items-center justify-center px-4">
      <Card className="w-full max-w-md py-6 [--card-spacing:--spacing(6)]">
        <CardHeader>
          <p className="text-sm text-muted-foreground">Tasker</p>
          <CardTitle className="text-xl font-semibold">{title}</CardTitle>
        </CardHeader>
        <CardContent>{children}</CardContent>
      </Card>
    </div>
  )
}
