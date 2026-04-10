import { useState, useMemo } from 'react'
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, RefreshControl, ActivityIndicator,
} from 'react-native'
import { useRouter } from 'expo-router'
import { useAuth } from '@/hooks/useAuth'
import { useLobbies } from '@/hooks/useLobbies'
import { LobbyCard } from '@/components/LobbyCard'
import { Button } from '@/components/ui/Button'
import { Avatar } from '@/components/Avatar'
import { COLORS, SPACING, RADIUS, GAME_CONFIG, CITIES } from '@/constants'
import type { GameType, City } from '@/lib/database.types'

type Tab = 'all' | 'mine'
type GameFilter = GameType | 'all'

export default function HomeScreen() {
  const { user } = useAuth()
  const router = useRouter()

  const [tab, setTab] = useState<Tab>('all')
  const [gameFilter, setGameFilter] = useState<GameFilter>('all')
  const [cityFilter, setCityFilter] = useState<City>((user?.city as City) ?? 'Sydney')

  const { lobbies, loading, refresh } = useLobbies({
    city: cityFilter,
    gameType: gameFilter === 'all' ? undefined : gameFilter,
    myUserId: tab === 'mine' ? user?.id : undefined,
  })

  if (!user) return null

  return (
    <View style={styles.container}>
      {/* 顶部导航 */}
      <View style={styles.navbar}>
        <Text style={styles.navTitle}>麻了德了</Text>
        <TouchableOpacity onPress={() => router.push('/profile')}>
          <Avatar user={user} size={34} />
        </TouchableOpacity>
      </View>

      {/* Tab: 全部局 / 我的局 */}
      <View style={styles.tabRow}>
        {(['all', 'mine'] as Tab[]).map(t => (
          <TouchableOpacity key={t} style={[styles.tab, tab === t && styles.tabActive]} onPress={() => setTab(t)}>
            <Text style={[styles.tabLabel, tab === t && styles.tabLabelActive]}>
              {t === 'all' ? '全部局' : '我的局'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* 筛选栏 */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterBar} contentContainerStyle={styles.filterContent}>
        {/* 城市 */}
        {CITIES.map(c => (
          <FilterChip key={c} label={c} active={cityFilter === c} onPress={() => setCityFilter(c)} />
        ))}
        <View style={styles.filterDivider} />
        {/* 游戏类型 */}
        <FilterChip label="全部" active={gameFilter === 'all'} onPress={() => setGameFilter('all')} />
        {(Object.keys(GAME_CONFIG) as GameType[]).map(g => (
          <FilterChip
            key={g}
            label={`${GAME_CONFIG[g].emoji} ${GAME_CONFIG[g].label}`}
            active={gameFilter === g}
            onPress={() => setGameFilter(g)}
          />
        ))}
      </ScrollView>

      {/* 局列表 */}
      <ScrollView
        style={styles.list}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} tintColor={COLORS.primary} />}
      >
        {loading && lobbies.length === 0 ? (
          <ActivityIndicator color={COLORS.primary} style={{ marginTop: 48 }} />
        ) : lobbies.length === 0 ? (
          <EmptyState tab={tab} />
        ) : (
          lobbies.map(lobby => (
            <LobbyCard
              key={lobby.id}
              lobby={lobby}
              onPress={() => router.push(`/lobby/${lobby.id}`)}
            />
          ))
        )}
      </ScrollView>

      {/* 发起局 FAB */}
      <TouchableOpacity style={styles.fab} onPress={() => router.push('/create-lobby')} activeOpacity={0.85}>
        <Text style={styles.fabIcon}>＋</Text>
      </TouchableOpacity>
    </View>
  )
}

function FilterChip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <TouchableOpacity
      style={[chipStyles.chip, active && chipStyles.active]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Text style={[chipStyles.label, active && chipStyles.labelActive]}>{label}</Text>
    </TouchableOpacity>
  )
}

function EmptyState({ tab }: { tab: Tab }) {
  return (
    <View style={emptyStyles.container}>
      <Text style={emptyStyles.emoji}>🎲</Text>
      <Text style={emptyStyles.title}>{tab === 'mine' ? '还没有参与的局' : '这里还没有局'}</Text>
      <Text style={emptyStyles.sub}>{tab === 'mine' ? '发起一局或者加入别人的局' : '换个城市或者游戏类型看看？'}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  navbar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: SPACING.xl, paddingTop: 56, paddingBottom: SPACING.md,
    backgroundColor: COLORS.bg,
  },
  navTitle: { fontSize: 28, fontWeight: '700', color: COLORS.label },
  tabRow: {
    flexDirection: 'row', marginHorizontal: SPACING.xl, marginBottom: SPACING.sm,
    backgroundColor: COLORS.surface, borderRadius: RADIUS.lg,
    padding: 3,
  },
  tab: { flex: 1, paddingVertical: SPACING.sm, borderRadius: RADIUS.md, alignItems: 'center' },
  tabActive: { backgroundColor: COLORS.bg, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 4, shadowOffset: { width: 0, height: 1 }, elevation: 2 },
  tabLabel: { fontSize: 15, fontWeight: '500', color: COLORS.labelTertiary },
  tabLabelActive: { color: COLORS.label, fontWeight: '600' },
  filterBar: { flexGrow: 0 },
  filterContent: { paddingHorizontal: SPACING.xl, gap: SPACING.sm, paddingVertical: SPACING.xs },
  filterDivider: { width: 1, backgroundColor: COLORS.separator, marginVertical: 4 },
  list: { flex: 1 },
  listContent: { paddingTop: SPACING.sm, paddingBottom: 100 },
  fab: {
    position: 'absolute', bottom: 32, right: SPACING.xl,
    width: 56, height: 56, borderRadius: 28,
    backgroundColor: COLORS.primary,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 8,
  },
  fabIcon: { fontSize: 28, color: '#fff', lineHeight: 32 },
})

const chipStyles = StyleSheet.create({
  chip: {
    paddingHorizontal: SPACING.md, paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.surface,
    borderWidth: 1, borderColor: COLORS.separatorThin,
  },
  active: { backgroundColor: COLORS.primaryLight, borderColor: COLORS.primary },
  label: { fontSize: 14, color: COLORS.labelSecondary, fontWeight: '500' },
  labelActive: { color: COLORS.primary, fontWeight: '600' },
})

const emptyStyles = StyleSheet.create({
  container: { alignItems: 'center', paddingTop: 64, gap: SPACING.sm },
  emoji: { fontSize: 48 },
  title: { fontSize: 17, fontWeight: '600', color: COLORS.labelSecondary },
  sub: { fontSize: 14, color: COLORS.labelTertiary, textAlign: 'center', paddingHorizontal: SPACING.xxl },
})
