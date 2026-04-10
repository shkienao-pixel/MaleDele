import { View, Text } from 'react-native'
import { SKILL_CONFIG } from '@/constants'
import { cn } from '@/lib/utils'
import type { SkillLevel } from '@/lib/database.types'

export function SkillBadge({ level, size = 'md' }: { level: SkillLevel; size?: 'sm' | 'md' }) {
  const config = SKILL_CONFIG[level]
  return (
    <View
      className={cn(
        'flex-row items-center rounded-lg',
        size === 'sm' ? 'gap-1 px-1.5 py-0.5' : 'gap-1 px-2 py-1'
      )}
      style={{ backgroundColor: config.bg }}
    >
      <Text style={{ fontSize: size === 'sm' ? 12 : 14 }}>{config.emoji}</Text>
      <Text
        className={cn('font-semibold', size === 'sm' ? 'text-xs' : 'text-xs')}
        style={{ color: config.color }}
      >
        {config.label}
      </Text>
    </View>
  )
}
