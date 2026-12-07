import { type FormEvent, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import { ErrorAlert } from '../../components/ErrorAlert'
import { Field } from '../../components/Field'
import { PasswordField } from '../../components/PasswordField'
import { PublicFrame } from '../../components/PublicFrame'
import { useAuth } from '../../contexts/AuthContext'
import { formatCpf, onlyDigits } from '../../utils/digits'
import { getErrorMessage, homePath } from '../../utils/format'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [cpf, setCpf] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const current = await login(onlyDigits(cpf), password)
      navigate(homePath(current.role), { replace: true })
    } catch (err) {
      setError(getErrorMessage(err, 'CPF ou senha inválidos.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <PublicFrame title="Entrar">
      <form className="grid gap-4" onSubmit={(event) => void handleSubmit(event)}>
        {error && <ErrorAlert>{error}</ErrorAlert>}
        <Field label="CPF">
          <Input
            name="username"
            autoComplete="username"
            inputMode="numeric"
            placeholder="000.000.000-00"
            value={cpf}
            onChange={(event) => setCpf(formatCpf(event.target.value))}
            required
          />
        </Field>
        <Field label="Senha">
          <PasswordField
            name="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="current-password"
            required
          />
        </Field>
        <Button className="w-full" type="submit" disabled={submitting}>
          {submitting ? 'Entrando...' : 'Entrar'}
        </Button>
        <Link to="/forgot-password" className="block text-center text-sm text-muted-foreground">
          Esqueci a senha
        </Link>
      </form>
    </PublicFrame>
  )
}
