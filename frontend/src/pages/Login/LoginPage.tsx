import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import { AuthButton } from '@/components/auth/button'
import { AuthInput } from '@/components/auth/input'
import { AuthLabel } from '@/components/auth/label'
import { PublicFrame } from '@/components/PublicFrame'
import { useAuth } from '@/contexts/AuthContext'
import { toastError } from '@/store/toast.store'
import { formatCpf, onlyDigits } from '@/utils/digits'
import { getErrorMessage, homePath } from '@/utils/format'

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [cpf, setCpf] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    setSubmitting(true)
    try {
      const current = await login(onlyDigits(cpf), password)
      navigate(homePath(current.role), { replace: true })
    } catch (err) {
      toastError(getErrorMessage(err, 'CPF ou senha inválidos.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <PublicFrame title="Entrar">
      <form className="flex flex-col gap-4" onSubmit={onSubmit}>
        <div className="flex flex-col gap-2">
          <AuthLabel htmlFor="cpf">CPF</AuthLabel>
          <AuthInput
            id="cpf"
            name="username"
            autoComplete="username"
            inputMode="numeric"
            placeholder="000.000.000-00"
            value={cpf}
            onChange={(event) => setCpf(formatCpf(event.target.value))}
            required
          />
        </div>
        <div className="flex flex-col gap-2">
          <AuthLabel htmlFor="password">Senha</AuthLabel>
          <AuthInput
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </div>
        <AuthButton type="submit" className="w-full" disabled={submitting}>
          Entrar
        </AuthButton>
        <Link to="/forgot-password" className="block text-center text-sm text-muted-foreground">
          Esqueci a senha
        </Link>
      </form>
    </PublicFrame>
  )
}
