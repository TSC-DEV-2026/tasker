import { type FormEvent, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import { PublicFrame } from '../../components/PublicFrame'
import { useAuth } from '../../contexts/AuthContext'
import { formatCpf, onlyDigits } from '../../utils/digits'
import { getErrorMessage, homePath } from '../../utils/format'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toastError } from '@/store/toast.store'

const loginFieldClass =
  'h-10 min-h-10 py-0 text-sm placeholder:text-[#9ca3af] hover:border-border focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20'

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [cpf, setCpf] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent) {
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
      <form className="space-y-4" onSubmit={(event) => void handleSubmit(event)}>
        <div className="space-y-2">
          <Label htmlFor="cpf">CPF</Label>
          <Input
            id="cpf"
            name="username"
            autoComplete="username"
            inputMode="numeric"
            placeholder="000.000.000-00"
            value={cpf}
            onChange={(event) => setCpf(formatCpf(event.target.value))}
            className={loginFieldClass}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Senha</Label>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className={loginFieldClass}
            required
          />
        </div>
        <Button type="submit" className="h-10 w-full" disabled={submitting}>
          Entrar
        </Button>
        <Link to="/forgot-password" className="block text-center text-sm text-muted-foreground">
          Esqueci a senha
        </Link>
      </form>
    </PublicFrame>
  )
}
