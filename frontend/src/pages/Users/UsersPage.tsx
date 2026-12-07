import { Pencil } from 'lucide-react'
import { type FormEvent, useEffect, useState } from 'react'

import { createUser, listUsers, updateUser } from '../../api/users'
import { ErrorAlert } from '../../components/ErrorAlert'
import { Field } from '../../components/Field'
import { useAuth } from '../../contexts/AuthContext'
import type { User, UserRole } from '../../types'
import { formatCpf, onlyDigits } from '../../utils/digits'
import { getErrorMessage, roleLabel } from '../../utils/format'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

export function UsersPage() {
  const { user: currentUser, applyUser } = useAuth()
  const [users, setUsers] = useState<User[]>([])
  const [error, setError] = useState('')
  const [name, setName] = useState('')
  const [cpf, setCpf] = useState('')
  const [email, setEmail] = useState('')
  const [role, setRole] = useState<UserRole>('COLLABORATOR')
  const [saving, setSaving] = useState(false)
  const [editing, setEditing] = useState<User | null>(null)
  const [editName, setEditName] = useState('')
  const [editRole, setEditRole] = useState<UserRole>('COLLABORATOR')
  const [editActive, setEditActive] = useState(true)

  async function loadUsers() {
    try {
      setUsers(await listUsers())
    } catch (err) {
      setError(getErrorMessage(err, 'Não foi possível carregar os usuários.'))
    }
  }

  useEffect(() => {
    void loadUsers()
  }, [])

  function startEdit(user: User) {
    setEditing(user)
    setEditName(user.name)
    setEditRole(user.role)
    setEditActive(user.is_active)
    setError('')
  }

  async function handleCreate(event: FormEvent) {
    event.preventDefault()
    setSaving(true)
    setError('')
    try {
      await createUser({ name, cpf: onlyDigits(cpf), email: email.trim() || undefined, role })
      setName('')
      setCpf('')
      setEmail('')
      setRole('COLLABORATOR')
      await loadUsers()
    } catch (err) {
      setError(getErrorMessage(err, 'Não foi possível cadastrar o usuário.'))
    } finally {
      setSaving(false)
    }
  }

  async function handleUpdate(event: FormEvent) {
    event.preventDefault()
    if (!editing) {
      return
    }
    setSaving(true)
    setError('')
    try {
      const updated = await updateUser(editing.id, {
        name: editName,
        role: editRole,
        is_active: editActive,
      })
      setEditing(null)
      if (editing.id === currentUser?.id) {
        applyUser(updated)
      }
      await loadUsers()
    } catch (err) {
      setError(getErrorMessage(err, 'Não foi possível atualizar o usuário.'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <section>
      <div className="mb-[1.2rem] flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-muted-foreground">
            Cadastre pessoas da empresa pelo CPF. O login e a senha são os do Auther: se a pessoa ainda não tem conta lá, informe o e-mail para ela receber o convite.
          </p>
        </div>
      </div>

      {error && <ErrorAlert>{error}</ErrorAlert>}

      <Card className="mb-4">
        <CardContent>
          <form className="grid gap-3" onSubmit={(event) => void handleCreate(event)}>
            <h2 className="text-[1.05rem] font-semibold">Novo usuário</h2>
            <div className="grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-[0.85rem]">
              <Field label="Nome">
                <Input value={name} onChange={(event) => setName(event.target.value)} required />
              </Field>
              <Field label="CPF">
                <Input
                  inputMode="numeric"
                  placeholder="000.000.000-00"
                  value={cpf}
                  onChange={(event) => setCpf(formatCpf(event.target.value))}
                  required
                />
              </Field>
            </div>
            <div className="grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-[0.85rem]">
              <Field label="E-mail (só se for novo no Auther)">
                <Input type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
              </Field>
              <Field label="Perfil">
                <Select value={role} onValueChange={(value) => setRole(value as UserRole)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent position="popper">
                    <SelectItem value="COLLABORATOR">Colaborador</SelectItem>
                    <SelectItem value="ADMIN">Administrador</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
            </div>
            <Button className="w-fit" type="submit" disabled={saving}>
              {saving ? 'Salvando...' : '+ Novo usuário'}
            </Button>
          </form>
        </CardContent>
      </Card>

      {editing && (
        <Card className="mb-4">
          <CardContent>
            <form className="grid gap-3" onSubmit={(event) => void handleUpdate(event)}>
              <h2 className="text-[1.05rem] font-semibold">Editar {editing.name}</h2>
              <div className="grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-[0.85rem]">
                <Field label="Nome">
                  <Input value={editName} onChange={(event) => setEditName(event.target.value)} required />
                </Field>
                <Field label="CPF">
                  <Input value={formatCpf(editing.cpf ?? '')} disabled />
                </Field>
              </div>
              <div className="grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-[0.85rem]">
                <Field label="Perfil">
                  <Select value={editRole} onValueChange={(value) => setEditRole(value as UserRole)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent position="popper">
                      <SelectItem value="COLLABORATOR">Colaborador</SelectItem>
                      <SelectItem value="ADMIN">Administrador</SelectItem>
                    </SelectContent>
                  </Select>
                </Field>
                <Field label="Situação">
                  <Select
                    value={editActive ? 'active' : 'inactive'}
                    onValueChange={(value) => setEditActive(value === 'active')}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent position="popper">
                      <SelectItem value="active">Ativo</SelectItem>
                      <SelectItem value="inactive">Inativo</SelectItem>
                    </SelectContent>
                  </Select>
                </Field>
              </div>
              <div className="flex gap-[0.6rem] max-[800px]:grid max-[800px]:grid-cols-1">
                <Button type="submit" disabled={saving}>
                  {saving ? 'Salvando...' : 'Salvar alterações'}
                </Button>
                <Button type="button" variant="ghost" onClick={() => setEditing(null)}>
                  Cancelar
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>CPF</TableHead>
                <TableHead>Perfil</TableHead>
                <TableHead>Situação</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>{item.name}</TableCell>
                  <TableCell>{formatCpf(item.cpf ?? '')}</TableCell>
                  <TableCell>{roleLabel(item.role)}</TableCell>
                  <TableCell>
                    <Badge
                      className={
                        item.is_active
                          ? 'rounded-full border-ok/40 bg-ok/10 px-[0.62rem] py-[0.18rem] text-ok'
                          : 'rounded-full border-border bg-muted px-[0.62rem] py-[0.18rem] text-muted-foreground'
                      }
                    >
                      {item.is_active ? 'Ativo' : 'Inativo'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      type="button"
                      title="Editar"
                      aria-label={`Editar ${item.name}`}
                      onClick={() => startEdit(item)}
                    >
                      <Pencil />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </section>
  )
}
