import { type FormEvent, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'

import { resetPassword } from '../../api/auth'
import { ErrorAlert } from '../../components/ErrorAlert'
import { Field } from '../../components/Field'
import { PasswordField } from '../../components/PasswordField'
import { PublicFrame } from '../../components/PublicFrame'
import { getErrorMessage } from '../../utils/format'
import { Button } from '@/components/ui/button'

export function ResetPasswordPage() {
  const [params] = useSearchParams()
  const [token] = useState(() => params.get('token') || '')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (token && window.location.search.includes('token=')) {
    window.history.replaceState({}, '', '/reset-password')
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError('')
    setMessage('')
    if (password !== confirm) {
      setError('A confirmação não confere com a senha nova.')
      return
    }
    if (!token) {
      setError('Token ausente. Abra o link enviado por e-mail.')
      return
    }
    setSubmitting(true)
    try {
      const result = await resetPassword(token, password)
      setMessage(result.message)
    } catch (err) {
      setError(getErrorMessage(err, 'Não foi possível definir a senha.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <PublicFrame title="Definir senha">
      <form className="grid gap-4" onSubmit={(event) => void handleSubmit(event)}>
        {error && <ErrorAlert>{error}</ErrorAlert>}
        <Field label="Senha nova">
          <PasswordField
            autoComplete="new-password"
            minLength={8}
            maxLength={72}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </Field>
        <Field label="Confirmar senha">
          <PasswordField
            autoComplete="new-password"
            minLength={8}
            maxLength={72}
            value={confirm}
            onChange={(event) => setConfirm(event.target.value)}
            required
          />
        </Field>
        {message ? <p className="text-sm">{message}</p> : null}
        <Button className="w-full" type="submit" disabled={submitting}>
          Salvar
        </Button>
        <Link to="/login" className="block text-center text-sm text-muted-foreground">
          Ir para o login
        </Link>
      </form>
    </PublicFrame>
  )
}
