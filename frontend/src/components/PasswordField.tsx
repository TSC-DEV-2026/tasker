import type { InputHTMLAttributes } from 'react'

import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

interface PasswordFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  inputClassName?: string
}

export function PasswordField({ className, inputClassName, ...props }: PasswordFieldProps) {
  return <Input type="password" className={cn(className, inputClassName)} {...props} />
}
