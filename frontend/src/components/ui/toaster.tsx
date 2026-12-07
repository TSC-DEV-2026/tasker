import { AlertTriangle, CheckCircle2, XCircle, X } from 'lucide-react'

import { useToastStore, type ToastKind } from '@/store/toast.store'
import { cn } from '@/lib/utils'

const icons: Record<ToastKind, typeof CheckCircle2> = {
  success: CheckCircle2,
  error: XCircle,
  warning: AlertTriangle,
}

const tones: Record<ToastKind, string> = {
  success: 'border-ok/30 text-ok',
  error: 'border-destructive/30 text-destructive',
  warning: 'border-warn/30 text-warn',
}

export function Toaster() {
  const toasts = useToastStore((state) => state.toasts)
  const dismiss = useToastStore((state) => state.dismiss)
  return (
    <div className="pointer-events-none fixed right-4 bottom-4 z-[90] flex w-80 flex-col gap-2">
      {toasts.map((toast) => {
        const Icon = icons[toast.kind]
        return (
          <div
            key={toast.id}
            role="status"
            className={cn(
              'pointer-events-auto flex items-start gap-2 rounded-lg border bg-card px-3 py-2.5 text-sm shadow-lg',
              tones[toast.kind],
            )}
          >
            <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
            <p className="flex-1 text-foreground">{toast.message}</p>
            <button
              type="button"
              onClick={() => dismiss(toast.id)}
              className="cursor-pointer text-muted-foreground hover:text-foreground"
              aria-label="Fechar aviso"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )
      })}
    </div>
  )
}
