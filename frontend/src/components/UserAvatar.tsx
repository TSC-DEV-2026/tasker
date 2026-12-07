import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { cn } from '@/lib/utils'

export function UserAvatar({
  label,
  size = 'default',
}: {
  label: string
  size?: 'default' | 'sm'
}) {
  return (
    <Avatar
      size={size}
      className={cn(
        'border border-primary/20 after:hidden',
        size === 'default' && 'size-9',
        size === 'sm' && 'size-7',
      )}
    >
      <AvatarFallback className="bg-primary font-bold text-primary-foreground group-data-[size=sm]/avatar:text-[0.7rem]">
        {label}
      </AvatarFallback>
    </Avatar>
  )
}
