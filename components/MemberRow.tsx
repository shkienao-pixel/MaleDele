import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { COLORS, SPACING, RADIUS, SKILL_CONFIG } from '@/constants'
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
    <View style={styles.row}>
      <Avatar user={user} size={40} />
      <View style={styles.info}>
        <View style={styles.nameRow}>
          <Text style={styles.name}>{user.display_name}</Text>
          {isHost && <Text style={styles.hostTag}>发起人</Text>}
        </View>
        <Text style={styles.sub}>{user.city} · {user.district}</Text>
      </View>
      <View style={[styles.skillBadge, { backgroundColor: skillConfig.bg }]}>
        <Text style={[styles.skillText, { color: skillConfig.color }]}>
          {skillConfig.emoji} {skillConfig.label}
        </Text>
      </View>
      {canKick && (
        <TouchableOpacity onPress={onKick} style={styles.kickBtn} hitSlop={8}>
          <Text style={styles.kickText}>移除</Text>
        </TouchableOpacity>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: SPACING.sm, gap: SPACING.md,
  },
  info: { flex: 1 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.xs },
  name: { fontSize: 15, fontWeight: '600', color: COLORS.label },
  hostTag: {
    fontSize: 11, fontWeight: '600', color: COLORS.primary,
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 6, paddingVertical: 2, borderRadius: RADIUS.sm,
  },
  sub: { fontSize: 13, color: COLORS.labelTertiary, marginTop: 2 },
  skillBadge: {
    paddingHorizontal: SPACING.sm, paddingVertical: SPACING.xs,
    borderRadius: RADIUS.sm,
  },
  skillText: { fontSize: 12, fontWeight: '600' },
  kickBtn: { padding: SPACING.xs },
  kickText: { fontSize: 13, color: COLORS.primary, fontWeight: '500' },
})
