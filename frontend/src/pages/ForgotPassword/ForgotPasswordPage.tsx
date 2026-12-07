import { type FormEvent, useState } from 'react'
import { Link } from 'react-router-dom'

import { forgotPassword } from '../../api/auth'
import { ErrorAlert } from '../../components/ErrorAlert'
import { Field } from '../../components/Field'
import { PublicFrame } from '../../components/PublicFrame'
import { getErrorMessage } from '../../utils/format'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError('')
    setMessage('')
    setSubmitting(true)
    try {
      const result = await forgotPassword(email.trim())
      setMessage(result.message)
    } catch (err) {
      setError(getErrorMessage(err, 'Não foi possível enviar.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <PublicFrame title="Esqueci a senha">
      <form className="grid gap-4" onSubmit={(event) => void handleSubmit(event)}>
        {error && <ErrorAlert>{error}</ErrorAlert>}
        <Field label="E-mail">
          <Input
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </Field>
        {message ? <p className="text-sm">{message}</p> : null}
        <Button className="w-full" type="submit" disabled={submitting}>
          Enviar
        </Button>
        <Link to="/login" className="block text-center text-sm text-muted-foreground">
          Voltar ao login
        </Link>
      </form>
    </PublicFrame>
  )
}
