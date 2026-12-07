import type { ReactNode } from 'react'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

type PublicFrameProps = {
  title: string
  children: ReactNode
}

export function PublicFrame({ title, children }: PublicFrameProps) {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <Card className="w-full max-w-md gap-0 py-0 [--card-spacing:--spacing(6)]">
        <CardHeader className="space-y-1 gap-1 p-6">
          <p className="text-sm text-muted-foreground">Tasker</p>
          <CardTitle className="text-xl leading-none font-semibold">{title}</CardTitle>
        </CardHeader>
        <CardContent className="p-6 pt-0">{children}</CardContent>
      </Card>
    </div>
  )
}
