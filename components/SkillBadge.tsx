import { View, Text, StyleSheet } from 'react-native'
import { SKILL_CONFIG, RADIUS, SPACING } from '@/constants'
import type { SkillLevel } from '@/lib/database.types'

export function SkillBadge({ level, size = 'md' }: { level: SkillLevel; size?: 'sm' | 'md' }) {
  const config = SKILL_CONFIG[level]
  return (
    <View style={[styles.badge, { backgroundColor: config.bg }, size === 'sm' && styles.sm]}>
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
  emoji:   { fontSize: 14 },
  emojiSm: { fontSize: 12 },
  label:   { fontSize: 13, fontWeight: '600' },
  labelSm: { fontSize: 11 },
})
