import { useState } from 'react'
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, RefreshControl, ActivityIndicator,
} from 'react-native'
import { useRouter } from 'expo-router'
import { useAuth } from '@/hooks/useAuth'
import { useLobbies } from '@/hooks/useLobbies'
import { useCity } from '@/hooks/useCity'
import { LobbyCard } from '@/components/LobbyCard'
import { Avatar } from '@/components/Avatar'
import { AppIcon } from '@/components/AppIcon'
import { COLORS, SPACING, RADIUS, GAME_CONFIG, CITIES } from '@/constants'
import type { GameType } from '@/lib/database.types'
import type { City } from '@/constants'

type Tab = 'all' | 'mine'
type GameFilter = GameType | 'all'

export default function DiscoverScreen() {
  const { user, isMock } = useAuth()
  const router = useRouter()

  const [tab, setTab] = useState<Tab>('all')
  const [gameFilter, setGameFilter] = useState<GameFilter>('all')

  const { city: cityFilter, setCity: setCityFilter, locationStatus } = useCity(
    (user?.city as City) ?? 'Sydney'
  )

  const { lobbies, loading, refresh } = useLobbies({
    city: cityFilter,
    gameType: gameFilter === 'all' ? undefined : gameFilter,
    myUserId: tab === 'mine' ? user?.id : undefined,
    isMock,
  })

  if (!user) return null

  return (
    <View style={styles.container}>
      {/* 顶部 */}
      <View style={styles.navbar}>
        <View>
          <Text style={styles.navTitle}>麻了德了</Text>
          <View style={styles.navSubRow}>
            <AppIcon
              name={locationStatus === 'granted' ? 'location' : locationStatus === 'detecting' ? 'location-outline' : 'location-outline'}
              size={13}
              color={locationStatus === 'granted' ? COLORS.primary : COLORS.labelTertiary}
            />
            <Text style={styles.navSub}>
              {locationStatus === 'detecting' ? '定位中…' : cityFilter + ' · 发现附近的局'}
            </Text>
          </View>
        </View>
        <View style={styles.navRight}>
          <TouchableOpacity
            style={styles.createBtn}
            onPress={() => router.push('/create-lobby')}
            activeOpacity={0.85}
          >
            <AppIcon name="add" size={20} color="#fff" />
            <Text style={styles.createBtnLabel}>发起局</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => router.push('/profile')}>
            <Avatar user={user} size={34} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Tab */}
      <View style={styles.tabRow}>
        {(['all', 'mine'] as Tab[]).map(t => (
          <TouchableOpacity
            key={t}
            style={[styles.tab, tab === t && styles.tabActive]}
            onPress={() => setTab(t)}
          >
            <AppIcon
              name={t === 'all' ? (tab === t ? 'compass' : 'compass-outline') : (tab === t ? 'bookmark' : 'bookmark-outline')}
              size={16}
              color={tab === t ? COLORS.label : COLORS.labelTertiary}
            />
            <Text style={[styles.tabLabel, tab === t && styles.tabLabelActive]}>
              {t === 'all' ? '全部局' : '我的局'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* 筛选栏 */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterBar}
        contentContainerStyle={styles.filterContent}
      >
        {CITIES.map(c => (
          <FilterChip
            key={c}
            label={c}
            active={cityFilter === c}
            onPress={() => setCityFilter(c)}
            showPin={locationStatus === 'granted' && cityFilter === c}
          />
        ))}
        <View style={styles.filterDivider} />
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

      {/* 列表 */}
      <ScrollView
        style={styles.list}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} tintColor={COLORS.primary} />}
      >
        {loading && lobbies.length === 0 ? (
          <ActivityIndicator color={COLORS.primary} style={{ marginTop: 48 }} />
        ) : lobbies.length === 0 ? (
          <EmptyState tab={tab} onCreate={() => router.push('/create-lobby')} />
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
    </View>
  )
}

function FilterChip({ label, active, onPress, showPin }: {
  label: string; active: boolean; onPress: () => void; showPin?: boolean
}) {
  return (
    <TouchableOpacity
      style={[chipStyles.chip, active && chipStyles.active]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      {showPin && (
        <AppIcon name="location" size={11} color={COLORS.primary} />
      )}
      <Text style={[chipStyles.label, active && chipStyles.labelActive]}>{label}</Text>
    </TouchableOpacity>
  )
}

function EmptyState({ tab, onCreate }: { tab: Tab; onCreate: () => void }) {
  return (
    <View style={emptyStyles.container}>
      <View style={emptyStyles.iconWrap}>
        <AppIcon name="dice-outline" size={48} color={COLORS.labelQuaternary} />
      </View>
      <Text style={emptyStyles.title}>{tab === 'mine' ? '还没有参与的局' : '这里还没有局'}</Text>
      <Text style={emptyStyles.sub}>
        {tab === 'mine' ? '发起一局或者加入别人的局' : '换个城市或游戏类型，或者发起一局'}
      </Text>
      {tab === 'mine' && (
        <TouchableOpacity style={emptyStyles.btn} onPress={onCreate}>
          <AppIcon name="add-circle-outline" size={18} color={COLORS.primary} />
          <Text style={emptyStyles.btnLabel}>发起局</Text>
        </TouchableOpacity>
      )}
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
  navTitle: { fontSize: 24, fontWeight: '800', color: COLORS.label, letterSpacing: -0.5 },
  navSubRow: { flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 2 },
  navSub: { fontSize: 13, color: COLORS.labelTertiary },
  navRight: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  createBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: COLORS.primary, borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.md, paddingVertical: SPACING.xs + 2,
  },
  createBtnLabel: { fontSize: 14, fontWeight: '600', color: '#fff' },
  tabRow: {
    flexDirection: 'row', marginHorizontal: SPACING.xl, marginBottom: SPACING.sm,
    backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, padding: 3,
  },
  tab: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 5, paddingVertical: SPACING.sm, borderRadius: RADIUS.md,
  },
  tabActive: {
    backgroundColor: COLORS.bg,
    shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 }, elevation: 2,
  },
  tabLabel: { fontSize: 14, fontWeight: '500', color: COLORS.labelTertiary },
  tabLabelActive: { color: COLORS.label, fontWeight: '600' },
  filterBar: { flexGrow: 0 },
  filterContent: { paddingHorizontal: SPACING.xl, gap: SPACING.sm, paddingVertical: SPACING.xs },
  filterDivider: { width: 1, backgroundColor: COLORS.separator, marginVertical: 4 },
  list: { flex: 1 },
  listContent: { paddingTop: SPACING.sm, paddingBottom: 20 },
})

const chipStyles = StyleSheet.create({
  chip: {
    paddingHorizontal: SPACING.md, paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full, backgroundColor: COLORS.surface,
    borderWidth: 1, borderColor: COLORS.separatorThin,
  },
  active: { backgroundColor: COLORS.primaryLight, borderColor: COLORS.primary },
  label: { fontSize: 14, color: COLORS.labelSecondary, fontWeight: '500' },
  labelActive: { color: COLORS.primary, fontWeight: '600' },
})

const emptyStyles = StyleSheet.create({
  container: { alignItems: 'center', paddingTop: 64, gap: SPACING.md },
  iconWrap: {
    width: 88, height: 88, borderRadius: 44,
    backgroundColor: COLORS.surface, alignItems: 'center', justifyContent: 'center',
  },
  title: { fontSize: 17, fontWeight: '600', color: COLORS.labelSecondary },
  sub: { fontSize: 14, color: COLORS.labelTertiary, textAlign: 'center', paddingHorizontal: SPACING.xxl },
  btn: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: SPACING.xs },
  btnLabel: { fontSize: 15, color: COLORS.primary, fontWeight: '600' },
})
