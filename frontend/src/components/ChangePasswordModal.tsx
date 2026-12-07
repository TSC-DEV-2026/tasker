import { type FormEvent, useState } from 'react'

import { changePassword } from '../api/auth'
import { Field } from './Field'
import { ErrorAlert } from './ErrorAlert'
import { PasswordField } from './PasswordField'
import { getErrorMessage } from '../utils/format'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

interface ChangePasswordModalProps {
  open: boolean
  onClose: () => void
  onChanged: () => Promise<void>
}

export function ChangePasswordModal({ open, onClose, onChanged }: ChangePasswordModalProps) {
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (newPassword !== confirmPassword) {
      setError('A confirmação não confere com a nova senha.')
      return
    }

    setSaving(true)
    setError('')
    try {
      await changePassword(currentPassword, newPassword)
      await onChanged()
    } catch (err) {
      setError(getErrorMessage(err, 'Não foi possível alterar a senha.'))
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => { if (!nextOpen) onClose() }}>
      <DialogContent showCloseButton={false} className="gap-3">
        <form className="grid gap-3" onSubmit={(event) => void handleSubmit(event)}>
          <DialogHeader>
            <DialogTitle className="text-[1.05rem] font-semibold">Alterar senha</DialogTitle>
            <DialogDescription>
              A senha é a mesma do Auther. Depois de salvar, você entra de novo com a senha nova.
            </DialogDescription>
          </DialogHeader>
          {error && <ErrorAlert>{error}</ErrorAlert>}
          <Field label="Senha atual">
            <PasswordField
              value={currentPassword}
              onChange={(event) => setCurrentPassword(event.target.value)}
              autoComplete="current-password"
              required
            />
          </Field>
          <Field label="Nova senha">
            <PasswordField
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              autoComplete="new-password"
              minLength={8}
              maxLength={72}
              required
            />
          </Field>
          <Field label="Confirmar nova senha">
            <PasswordField
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              autoComplete="new-password"
              minLength={8}
              maxLength={72}
              required
            />
          </Field>
          <DialogFooter className="mx-0 mb-0 flex-row justify-start gap-2.5 rounded-none border-0 bg-transparent p-0">
            <Button type="submit" disabled={saving}>
              {saving ? 'Salvando...' : 'Salvar'}
            </Button>
            <Button type="button" variant="ghost" onClick={onClose} disabled={saving}>
              Cancelar
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
