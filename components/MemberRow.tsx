import { View, Text, TouchableOpacity } from 'react-native'
import { SKILL_CONFIG } from '@/constants'
import { Avatar } from './Avatar'
import type { UserRow } from '@/lib/database.types'

interface Props {
  user: UserRow
  gameType: 'mahjong' | 'texas'
  isHost?: boolean
  canKick?: boolean
  onKick?: () => void
}

export function MemberRow({ user, gameType, isHost, canKick, onKick }: Props) {
  const skill = gameType === 'mahjong' ? user.skill_mahjong : user.skill_texas
  const skillConfig = SKILL_CONFIG[skill]

  return (
    <View className="flex-row items-center gap-3 py-2">
      <Avatar user={user} size={40} />
      <View className="flex-1">
        <View className="flex-row items-center gap-1">
          <Text className="text-base font-semibold text-foreground">{user.display_name}</Text>
          {isHost && (
            <Text className="text-xs font-semibold rounded-md px-1.5 py-0.5" style={{ color: '#FF3B30', backgroundColor: '#FF3B3015' }}>
              发起人
            </Text>
          )}
        </View>
        <Text className="text-sm text-muted-foreground mt-0.5">{user.city} · {user.district}</Text>
      </View>
      <View className="rounded-lg px-2 py-1" style={{ backgroundColor: skillConfig.bg }}>
        <Text className="text-xs font-semibold" style={{ color: skillConfig.color }}>
          {skillConfig.emoji} {skillConfig.label}
        </Text>
      </View>
      {canKick && (
        <TouchableOpacity onPress={onKick} className="p-1" hitSlop={8}>
          <Text className="text-sm font-medium" style={{ color: '#FF3B30' }}>移除</Text>
        </TouchableOpacity>
      )}
    </View>
  )
}
