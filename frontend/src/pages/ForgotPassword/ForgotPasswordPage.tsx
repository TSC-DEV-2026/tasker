import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'

import { forgotPassword } from '@/api/auth'
import { AuthButton } from '@/components/auth/button'
import { AuthInput } from '@/components/auth/input'
import { AuthLabel } from '@/components/auth/label'
import { PublicFrame } from '@/components/PublicFrame'
import { toastError, toastSuccess } from '@/store/toast.store'
import { getErrorMessage } from '@/utils/format'

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    setSubmitting(true)
    try {
      const result = await forgotPassword(email.trim())
      toastSuccess(result.message)
    } catch (err) {
      toastError(getErrorMessage(err, 'Não foi possível enviar.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <PublicFrame title="Esqueci a senha">
      <form className="flex flex-col gap-4" onSubmit={onSubmit}>
        <div className="flex flex-col gap-2">
          <AuthLabel htmlFor="email">E-mail</AuthLabel>
          <AuthInput
            id="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </div>
        <AuthButton type="submit" className="w-full" disabled={submitting}>
          Enviar
        </AuthButton>
        <Link to="/login" className="block text-center text-sm text-muted-foreground">
          Voltar ao login
        </Link>
      </form>
    </PublicFrame>
  )
}
