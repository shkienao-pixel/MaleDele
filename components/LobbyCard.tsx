import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { COLORS, SPACING, RADIUS, GAME_CONFIG, SKILL_REQUIRED_CONFIG } from '@/constants'
import { AppIcon } from './AppIcon'
import { GameBadge } from './GameBadge'
import type { LobbyWithDetails } from '@/lib/database.types'

interface Props {
  lobby: LobbyWithDetails
  onPress: () => void
}

function PlayerDots({ total, filled, confirmed }: { total: number; filled: number; confirmed: number }) {
  return (
    <View style={dots.row}>
      {Array.from({ length: total }).map((_, i) => {
        const isConfirmed = i < confirmed
        const isApp = i >= confirmed && i < filled
        return (
          <View
            key={i}
            style={[dots.dot, isConfirmed && dots.confirmed, isApp && dots.app]}
          />
        )
      })}
    </View>
  )
}

export function LobbyCard({ lobby, onPress }: Props) {
  const game = GAME_CONFIG[lobby.game_type]
  const isLocked = lobby.status === 'locked'
  const isFull = lobby.spots_left === 0

  const scheduledDate = new Date(lobby.scheduled_at)
  const dateStr = scheduledDate.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric', weekday: 'short' })
  const timeStr = scheduledDate.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>

      {/* 顶部：游戏标签 + 状态 */}
      <View style={styles.topRow}>
        <View style={[styles.gamePill, { backgroundColor: game.color + '15' }]}>
          <Text style={styles.gameEmoji}>{game.emoji}</Text>
          <Text style={[styles.gameLabel, { color: game.color }]}>{game.label}</Text>
        </View>
        <View style={styles.topRight}>
          {lobby.skill_required !== 'any' && (
            <Text style={styles.skillTag}>{SKILL_REQUIRED_CONFIG[lobby.skill_required].label}</Text>
          )}
          {isLocked ? (
            <View style={styles.lockedPill}>
              <AppIcon name="lock-closed" size={10} color={COLORS.labelTertiary} />
              <Text style={styles.lockedLabel}>锁局</Text>
            </View>
          ) : (
            <View style={[styles.statusDot, isFull ? styles.statusFull : styles.statusOpen]} />
          )}
        </View>
      </View>

      {/* 标题 */}
      <Text style={styles.title} numberOfLines={1}>{lobby.title}</Text>

      {/* 元信息行 */}
      <View style={styles.metaGrid}>
        <View style={styles.metaItem}>
          <AppIcon name="location-outline" size={13} color={COLORS.labelTertiary} />
          <Text style={styles.metaText}>{lobby.district} · {lobby.city}</Text>
        </View>
        <View style={styles.metaItem}>
          <AppIcon name="time-outline" size={13} color={COLORS.labelTertiary} />
          <Text style={styles.metaText}>{dateStr} {timeStr}</Text>
        </View>
      </View>

      {/* 人数进度 */}
      <View style={styles.progressRow}>
        <View style={styles.progressLeft}>
          <AppIcon name="people-outline" size={13} color={COLORS.labelTertiary} />
          <PlayerDots
            total={lobby.max_players}
            filled={lobby.total_count}
            confirmed={lobby.confirmed_count}
          />
        </View>
        <Text style={[styles.spotsText, isFull && styles.spotsTextFull]}>
          {isFull ? '已满' : `还差 ${lobby.spots_left} 人`}
        </Text>
      </View>

      {lobby.notes ? (
        <Text style={styles.notes} numberOfLines={1}>{lobby.notes}</Text>
      ) : null}
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    marginHorizontal: SPACING.lg,
    marginVertical: SPACING.sm,
    gap: SPACING.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 10,
    elevation: 3,
  },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  gamePill: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    paddingHorizontal: SPACING.sm, paddingVertical: 3,
    borderRadius: RADIUS.full,
  },
  gameEmoji: { fontSize: 13 },
  gameLabel: { fontSize: 12, fontWeight: '700' },
  topRight: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  skillTag: { fontSize: 12, color: COLORS.labelTertiary, fontWeight: '500' },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  statusOpen: { backgroundColor: COLORS.success },
  statusFull: { backgroundColor: COLORS.labelQuaternary },
  lockedPill: {
    flexDirection: 'row', alignItems: 'center', gap: 3,
    backgroundColor: COLORS.surfaceRaised,
    paddingHorizontal: 6, paddingVertical: 2, borderRadius: RADIUS.full,
  },
  lockedLabel: { fontSize: 11, color: COLORS.labelTertiary, fontWeight: '500' },
  title: { fontSize: 16, fontWeight: '600', color: COLORS.label },
  metaGrid: { gap: 4 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { fontSize: 13, color: COLORS.labelTertiary },
  progressRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  progressLeft: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  spotsText: { fontSize: 13, fontWeight: '600', color: COLORS.success },
  spotsTextFull: { color: COLORS.labelTertiary },
  notes: { fontSize: 13, color: COLORS.labelTertiary, fontStyle: 'italic' },
})

const dots = StyleSheet.create({
  row: { flexDirection: 'row', gap: 4, alignItems: 'center' },
  dot: {
    width: 10, height: 10, borderRadius: 5,
    backgroundColor: COLORS.separatorThin,
    borderWidth: 1, borderColor: COLORS.separator,
  },
  confirmed: { backgroundColor: COLORS.labelQuaternary, borderColor: COLORS.labelQuaternary },
  app: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
})
