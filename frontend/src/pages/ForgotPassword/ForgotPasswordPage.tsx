import { type FormEvent, useState } from 'react'
import { Link } from 'react-router-dom'

import { forgotPassword } from '../../api/auth'
import { PublicFrame } from '../../components/PublicFrame'
import { getErrorMessage } from '../../utils/format'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toastError, toastSuccess } from '@/store/toast.store'

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent) {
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
      <form className="space-y-4" onSubmit={(event) => void handleSubmit(event)}>
        <div className="space-y-2">
          <Label htmlFor="email">E-mail</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="h-10 min-h-10 py-0 text-sm placeholder:text-[#9ca3af] hover:border-border focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
            required
          />
        </div>
        <Button type="submit" className="h-10 w-full" disabled={submitting}>
          Enviar
        </Button>
        <Link to="/login" className="block text-center text-sm text-muted-foreground">
          Voltar ao login
        </Link>
      </form>
    </PublicFrame>
  )
}
