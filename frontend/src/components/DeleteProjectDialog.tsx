import { useState } from 'react'

import { deleteProject } from '../api/projects'
import type { Project } from '../types'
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
import { toastError, toastSuccess } from '@/store/toast.store'

interface DeleteProjectDialogProps {
  project: Project | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onDeleted: () => void
}

export function DeleteProjectDialog({
  project,
  open,
  onOpenChange,
  onDeleted,
}: DeleteProjectDialogProps) {
  const [deleting, setDeleting] = useState(false)

  async function handleDelete() {
    if (!project) {
      return
    }
    setDeleting(true)
    try {
      await deleteProject(project.id)
      toastSuccess('Projeto excluído.')
      onDeleted()
      onOpenChange(false)
    } catch (err) {
      toastError(getErrorMessage(err, 'Não foi possível excluir o projeto.'))
    } finally {
      setDeleting(false)
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) {
        }
        onOpenChange(nextOpen)
      }}
    >
      <DialogContent showCloseButton={false} className="gap-3">
        <DialogHeader>
          <DialogTitle className="text-[1.05rem] font-semibold">Excluir projeto</DialogTitle>
          <DialogDescription>
            {project
              ? `Excluir “${project.name}”? Conversas, anexos e tarefas deste projeto também serão apagados.`
              : 'Este projeto será excluído.'}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="mx-0 mb-0 flex-row justify-start gap-2.5 rounded-none border-0 bg-transparent p-0">
          <Button type="button" variant="destructive" onClick={() => void handleDelete()} disabled={deleting}>
            {deleting ? 'Excluindo...' : 'Excluir projeto'}
          </Button>
          <Button type="button" variant="ghost" onClick={() => onOpenChange(false)} disabled={deleting}>
            Cancelar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
