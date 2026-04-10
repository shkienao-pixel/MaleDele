import { View, Text, StyleSheet } from 'react-native'
import { GAME_CONFIG, RADIUS, SPACING } from '@/constants'
import type { GameType } from '@/lib/database.types'

export function GameBadge({ type, size = 'md' }: { type: GameType; size?: 'sm' | 'md' }) {
  const config = GAME_CONFIG[type]
  return (
    <View style={[styles.badge, { backgroundColor: config.color + '15' }, size === 'sm' && styles.sm]}>
      <Text style={size === 'sm' ? styles.emojiSm : styles.emoji}>{config.emoji}</Text>
      <Text style={[styles.label, { color: config.color }, size === 'sm' && styles.labelSm]}>
        {config.label}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.xs,
    paddingHorizontal: SPACING.sm, paddingVertical: SPACING.xs,
    borderRadius: RADIUS.sm,
  },
  sm:      { paddingHorizontal: 6, paddingVertical: 3 },
  emoji:   { fontSize: 16 },
  emojiSm: { fontSize: 13 },
  label:   { fontSize: 14, fontWeight: '600' },
  labelSm: { fontSize: 12 },
})
