import { Avatar as AvatarRoot, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import type { UserRow } from '@/lib/database.types'

interface Props {
  user: Pick<UserRow, 'avatar_url' | 'avatar_preset' | 'display_name'>
  size?: number
}

export function Avatar({ user, size = 40 }: Props) {
  const fallback = user.avatar_preset ?? user.display_name[0].toUpperCase()
  return (
    <AvatarRoot size={size}>
      {user.avatar_url
        ? <AvatarImage uri={user.avatar_url} size={size} />
        : <AvatarFallback size={size} label={fallback} />
      }
    </AvatarRoot>
  )
}
