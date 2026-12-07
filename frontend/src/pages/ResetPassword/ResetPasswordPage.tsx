import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'

import { resetPassword } from '@/api/auth'
import { AuthButton } from '@/components/auth/button'
import { AuthInput } from '@/components/auth/input'
import { AuthLabel } from '@/components/auth/label'
import { PublicFrame } from '@/components/PublicFrame'
import { toastError, toastSuccess } from '@/store/toast.store'
import { getErrorMessage } from '@/utils/format'

export function ResetPasswordPage() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const [token] = useState(() => params.get('token') || '')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (token && window.location.search.includes('token=')) {
    window.history.replaceState({}, '', '/reset-password')
  }

  async function onSubmit(event: FormEvent) {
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
      navigate('/login', { replace: true })
    } catch (err) {
      toastError(getErrorMessage(err, 'Não foi possível definir a senha.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <PublicFrame title="Definir senha">
      <form className="flex flex-col gap-4" onSubmit={onSubmit}>
        <div className="flex flex-col gap-2">
          <AuthLabel htmlFor="password">Senha nova</AuthLabel>
          <AuthInput
            id="password"
            type="password"
            autoComplete="new-password"
            minLength={8}
            maxLength={72}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </div>
        <div className="flex flex-col gap-2">
          <AuthLabel htmlFor="confirm">Confirmar senha</AuthLabel>
          <AuthInput
            id="confirm"
            type="password"
            autoComplete="new-password"
            minLength={8}
            maxLength={72}
            value={confirm}
            onChange={(event) => setConfirm(event.target.value)}
            required
          />
        </div>
        <AuthButton type="submit" className="w-full" disabled={submitting}>
          Salvar
        </AuthButton>
        <Link to="/login" className="block text-center text-sm text-muted-foreground">
          Ir para o login
        </Link>
      </form>
    </PublicFrame>
  )
}
