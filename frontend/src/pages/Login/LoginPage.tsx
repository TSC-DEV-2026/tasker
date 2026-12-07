import { type FormEvent, useState } from 'react'
import { Lock, User } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

import { ErrorAlert } from '../../components/ErrorAlert'
import { Field } from '../../components/Field'
import { PasswordField } from '../../components/PasswordField'
import { useAuth } from '../../contexts/AuthContext'
import { getErrorMessage, homePath } from '../../utils/format'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const current = await login(username, password)
      navigate(homePath(current.role), { replace: true })
    } catch (err) {
      setError(getErrorMessage(err, 'Usuário ou senha inválidos.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-dvh bg-background">
      <div className="relative hidden w-1/2 shrink-0 overflow-hidden bg-[#f3f4f6] md:block" aria-hidden="true">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/[0.035] to-black/[0.07]" />
      </div>
      <div className="flex min-h-dvh w-full items-center justify-center bg-background bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.72),rgba(244,244,245,0)_68%)] px-5 py-8 md:w-1/2 md:px-6 lg:px-10">
        <div className="w-full max-w-[480px] rounded-2xl border border-border bg-white px-6 py-8 shadow-[0_10px_30px_rgb(15_23_42/0.055),0_24px_55px_rgb(15_23_42/0.045)] sm:px-9 sm:py-10 lg:px-10">
          <p className="text-center text-base font-semibold tracking-tight text-[#1b2534]">
            Work<span className="text-primary">Hub</span>
          </p>
          <h1 className="mt-4 text-center text-[32px] font-bold leading-none tracking-tight text-[#1b2534]">Entrar</h1>
          <p className="mt-2.5 text-center text-[15px] leading-6 text-[#6e747f]">
            Acesse sua conta para continuar.
          </p>
          <form className="mt-8 grid gap-5" onSubmit={(event) => void handleSubmit(event)}>
            {error && <ErrorAlert>{error}</ErrorAlert>}
            <Field label="Usuário">
              <div className="relative">
                <User
                  className="pointer-events-none absolute top-1/2 left-3.5 size-[18px] -translate-y-1/2 text-[#94a3b8]"
                  strokeWidth={1.75}
                  aria-hidden
                />
                <Input
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  autoComplete="username"
                  placeholder="Digite seu usuário"
                  className="h-[50px] rounded-[10px] bg-white pr-3.5 pl-11 shadow-[0_4px_10px_rgb(15_23_42/0.035)]"
                  required
                />
              </div>
            </Field>
            <Field label="Senha">
              <div className="relative">
                <Lock
                  className="pointer-events-none absolute top-1/2 left-3.5 z-10 size-[18px] -translate-y-1/2 text-[#94a3b8]"
                  strokeWidth={1.75}
                  aria-hidden
                />
                <PasswordField
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="current-password"
                  placeholder="Digite sua senha"
                  inputClassName="h-[50px] rounded-[10px] bg-white pr-11 pl-11 shadow-[0_4px_10px_rgb(15_23_42/0.035)]"
                  required
                />
              </div>
            </Field>
            <Button
              className="mt-1 h-[50px] w-full rounded-[10px] text-[15px] shadow-[0_8px_16px_rgb(8_77_110/0.16)]"
              type="submit"
              disabled={submitting}
            >
              {submitting ? 'Entrando...' : 'Entrar'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}
