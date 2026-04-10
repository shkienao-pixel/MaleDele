import { View, Text } from 'react-native'
import { GAME_CONFIG } from '@/constants'
import { cn } from '@/lib/utils'
import type { GameType } from '@/lib/database.types'

export function GameBadge({ type, size = 'md' }: { type: GameType; size?: 'sm' | 'md' }) {
  const config = GAME_CONFIG[type]
  return (
    <View
      className={cn(
        'flex-row items-center rounded-lg',
        size === 'sm' ? 'gap-1 px-1.5 py-0.5' : 'gap-1 px-2 py-1'
      )}
      style={{ backgroundColor: config.color + '20' }}
    >
      <Text style={{ fontSize: size === 'sm' ? 13 : 16 }}>{config.emoji}</Text>
      <Text
        className={cn('font-bold', size === 'sm' ? 'text-xs' : 'text-sm')}
        style={{ color: config.color }}
      >
        {config.label}
      </Text>
    </View>
  )
}
