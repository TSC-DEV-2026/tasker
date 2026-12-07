import { type FormEvent, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'

import { resetPassword } from '../../api/auth'
import { PublicFrame } from '../../components/PublicFrame'
import { getErrorMessage } from '../../utils/format'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toastError, toastSuccess } from '@/store/toast.store'

const fieldClass =
  'h-10 min-h-10 py-0 text-sm placeholder:text-[#9ca3af] hover:border-border focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20'

export function ResetPasswordPage() {
  const [params] = useSearchParams()
  const [token] = useState(() => params.get('token') || '')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (token && window.location.search.includes('token=')) {
    window.history.replaceState({}, '', '/reset-password')
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (password !== confirm) {
      toastError('A confirmação não confere com a senha nova.')
      return
    }
    if (!token) {
      toastError('Token ausente. Abra o link enviado por e-mail.')
      return
    }
    setSubmitting(true)
    try {
      const result = await resetPassword(token, password)
      toastSuccess(result.message)
    } catch (err) {
      toastError(getErrorMessage(err, 'Não foi possível definir a senha.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <PublicFrame title="Definir senha">
      <form className="space-y-4" onSubmit={(event) => void handleSubmit(event)}>
        <div className="space-y-2">
          <Label htmlFor="password">Senha nova</Label>
          <Input
            id="password"
            type="password"
            autoComplete="new-password"
            minLength={8}
            maxLength={72}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className={fieldClass}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="confirm">Confirmar senha</Label>
          <Input
            id="confirm"
            type="password"
            autoComplete="new-password"
            minLength={8}
            maxLength={72}
            value={confirm}
            onChange={(event) => setConfirm(event.target.value)}
            className={fieldClass}
            required
          />
        </div>
        <Button type="submit" className="h-10 w-full" disabled={submitting}>
          Salvar
        </Button>
        <Link to="/login" className="block text-center text-sm text-muted-foreground">
          Ir para o login
        </Link>
      </form>
    </PublicFrame>
  )
}
