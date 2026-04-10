import { useState, useEffect, useCallback } from 'react'
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, Alert, ActivityIndicator, TextInput,
} from 'react-native'
import { useRouter } from 'expo-router'
import { useAuth } from '@/hooks/useAuth'
import { adminService, type AdminUserRow, type AdminLobbyRow } from '@/services/admin.service'
import { AppIcon, type AppIconName } from '@/components/AppIcon'
import { COLORS, SPACING, RADIUS, GAME_CONFIG } from '@/constants'

type Tab = 'overview' | 'users' | 'lobbies'

export default function AdminScreen() {
  const { user } = useAuth()
  const router = useRouter()
  const [tab, setTab] = useState<Tab>('overview')

  if (!user?.is_admin) {
    return (
      <View style={styles.blocked}>
        <AppIcon name="lock-closed" size={48} color={COLORS.labelQuaternary} />
        <Text style={styles.blockedText}>无权限访问</Text>
        <TouchableOpacity onPress={() => router.replace('/(tabs)')} style={styles.backBtn}>
          <Text style={styles.backBtnLabel}>返回首页</Text>
        </TouchableOpacity>
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <View style={styles.navbar}>
        <TouchableOpacity onPress={() => router.canGoBack() ? router.back() : router.replace('/(tabs)')} hitSlop={8}>
          <Text style={styles.back}>‹ 返回</Text>
        </TouchableOpacity>
        <Text style={styles.navTitle}>管理后台</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Tab 切换 */}
      <View style={styles.tabRow}>
        {([
          { key: 'overview', label: '概览', icon: 'stats-chart' },
          { key: 'users',    label: '用户', icon: 'people' },
          { key: 'lobbies',  label: '局',   icon: 'dice' },
        ] as { key: Tab; label: string; icon: AppIconName }[]).map(t => (
          <TouchableOpacity
            key={t.key}
            style={[styles.tab, tab === t.key && styles.tabActive]}
            onPress={() => setTab(t.key)}
          >
            <AppIcon name={tab === t.key ? t.icon : `${t.icon}-outline` as AppIconName} size={16} color={tab === t.key ? COLORS.primary : COLORS.labelTertiary} />
            <Text style={[styles.tabLabel, tab === t.key && styles.tabLabelActive]}>{t.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {tab === 'overview' && <OverviewTab />}
      {tab === 'users'    && <UsersTab />}
      {tab === 'lobbies'  && <LobbiesTab />}
    </View>
  )
}

// ─── 概览 ─────────────────────────────────────────────────────────────────────
function OverviewTab() {
  const [stats, setStats] = useState<{ users: number; lobbies: number; activeLobbies: number } | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    adminService.getStats()
      .then(setStats)
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <ActivityIndicator style={{ marginTop: 48 }} color={COLORS.primary} />

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={overviewStyles.grid}>
        <StatCard label="总用户数" value={stats?.users ?? 0} icon="people" color={COLORS.info} />
        <StatCard label="历史局数" value={stats?.lobbies ?? 0} icon="dice" color={COLORS.warning} />
        <StatCard label="进行中的局" value={stats?.activeLobbies ?? 0} icon="checkmark-circle" color={COLORS.success} />
      </View>
    </ScrollView>
  )
}

function StatCard({ label, value, icon, color }: { label: string; value: number; icon: AppIconName; color: string }) {
  return (
    <View style={[overviewStyles.card, { borderLeftColor: color }]}>
      <AppIcon name={icon} size={24} color={color} />
      <Text style={overviewStyles.value}>{value}</Text>
      <Text style={overviewStyles.label}>{label}</Text>
    </View>
  )
}

// ─── 用户管理 ─────────────────────────────────────────────────────────────────
function UsersTab() {
  const [users, setUsers] = useState<AdminUserRow[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  const load = useCallback(async (q?: string) => {
    setLoading(true)
    try {
      const data = await adminService.listUsers(q)
      setUsers(data)
    } catch {}
    finally { setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load])

  const toggleAdmin = async (u: AdminUserRow) => {
    const newVal = !u.is_admin
    Alert.alert(
      newVal ? `设为管理员？` : `取消管理员？`,
      u.display_name,
      [
        { text: '取消', style: 'cancel' },
        {
          text: '确认', onPress: async () => {
            try {
              await adminService.setAdmin(u.id, newVal)
              await load(search || undefined)
            } catch (e: any) {
              Alert.alert('操作失败', e.message)
            }
          },
        },
      ],
    )
  }

  return (
    <View style={{ flex: 1 }}>
      <View style={styles.searchBar}>
        <AppIcon name="search" size={16} color={COLORS.labelTertiary} />
        <TextInput
          style={styles.searchInput}
          placeholder="搜索昵称"
          placeholderTextColor={COLORS.labelTertiary}
          value={search}
          onChangeText={t => { setSearch(t); load(t || undefined) }}
        />
      </View>
      {loading ? (
        <ActivityIndicator style={{ marginTop: 32 }} color={COLORS.primary} />
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          {users.map(u => (
            <View key={u.id} style={userStyles.row}>
              <View style={userStyles.info}>
                <View style={userStyles.nameRow}>
                  <Text style={userStyles.name}>{u.display_name}</Text>
                  {u.is_admin && (
                    <View style={userStyles.adminBadge}>
                      <Text style={userStyles.adminBadgeText}>管理员</Text>
                    </View>
                  )}
                </View>
                <Text style={userStyles.meta}>{u.email}</Text>
                <Text style={userStyles.meta}>{u.district} · {u.city} · 注册于 {new Date(u.created_at).toLocaleDateString('zh-CN')}</Text>
              </View>
              <TouchableOpacity onPress={() => toggleAdmin(u)} style={userStyles.adminBtn} hitSlop={8}>
                <AppIcon
                  name={u.is_admin ? 'shield' : 'shield-outline'}
                  size={20}
                  color={u.is_admin ? COLORS.warning : COLORS.labelQuaternary}
                />
              </TouchableOpacity>
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  )
}

// ─── 局管理 ──────────────────────────────────────────────────────────────────
function LobbiesTab() {
  const [lobbies, setLobbies] = useState<AdminLobbyRow[]>([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('all')

  const load = useCallback(async (status: string) => {
    setLoading(true)
    try {
      const data = await adminService.listLobbies(status === 'all' ? undefined : status)
      setLobbies(data)
    } catch {}
    finally { setLoading(false) }
  }, [])

  useEffect(() => { load(statusFilter) }, [load, statusFilter])

  const cancelLobby = (l: AdminLobbyRow) => {
    Alert.alert('强制取消这个局？', `"${l.title}"`, [
      { text: '取消', style: 'cancel' },
      {
        text: '确认取消', style: 'destructive', onPress: async () => {
          try {
            await adminService.deleteLobby(l.id)
            await load(statusFilter)
          } catch (e: any) {
            Alert.alert('操作失败', e.message)
          }
        },
      },
    ])
  }

  const STATUS_TABS = [
    { key: 'all',      label: '全部' },
    { key: 'open',     label: '开放' },
    { key: 'locked',   label: '锁定' },
    { key: 'finished', label: '已结束' },
  ]

  return (
    <View style={{ flex: 1 }}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.miniTabBar} contentContainerStyle={styles.miniTabContent}>
        {STATUS_TABS.map(s => (
          <TouchableOpacity
            key={s.key}
            style={[styles.miniTab, statusFilter === s.key && styles.miniTabActive]}
            onPress={() => setStatusFilter(s.key)}
          >
            <Text style={[styles.miniTabLabel, statusFilter === s.key && styles.miniTabLabelActive]}>{s.label}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
      {loading ? (
        <ActivityIndicator style={{ marginTop: 32 }} color={COLORS.primary} />
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          {lobbies.map(l => (
            <View key={l.id} style={lobbyStyles.row}>
              <View style={lobbyStyles.info}>
                <View style={lobbyStyles.titleRow}>
                  <Text style={lobbyStyles.game}>{GAME_CONFIG[l.game_type as keyof typeof GAME_CONFIG]?.emoji}</Text>
                  <Text style={lobbyStyles.title} numberOfLines={1}>{l.title}</Text>
                  <View style={[lobbyStyles.status, { backgroundColor: statusColor(l.status) + '20' }]}>
                    <Text style={[lobbyStyles.statusText, { color: statusColor(l.status) }]}>{statusLabel(l.status)}</Text>
                  </View>
                </View>
                <Text style={lobbyStyles.meta}>{l.host_name} · {l.district}, {l.city}</Text>
                <Text style={lobbyStyles.meta}>{new Date(l.scheduled_at).toLocaleString('zh-CN', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</Text>
              </View>
              {l.status !== 'cancelled' && l.status !== 'finished' && (
                <TouchableOpacity onPress={() => cancelLobby(l)} hitSlop={8} style={lobbyStyles.cancelBtn}>
                  <AppIcon name="trash-outline" size={18} color={COLORS.primary} />
                </TouchableOpacity>
              )}
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  )
}

function statusLabel(s: string) {
  return s === 'open' ? '开放' : s === 'locked' ? '锁定' : s === 'finished' ? '已结束' : '已取消'
}
function statusColor(s: string) {
  return s === 'open' ? COLORS.success : s === 'locked' ? COLORS.warning : COLORS.labelTertiary
}

// ─── 样式 ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  blocked: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: SPACING.md },
  blockedText: { fontSize: 17, color: COLORS.labelTertiary },
  backBtn: { marginTop: SPACING.sm },
  backBtnLabel: { fontSize: 15, color: COLORS.info },
  navbar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: SPACING.xl, paddingTop: 56, paddingBottom: SPACING.md,
  },
  back: { fontSize: 17, color: COLORS.info, fontWeight: '500' },
  navTitle: { fontSize: 17, fontWeight: '600', color: COLORS.label },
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
  tabLabel: { fontSize: 13, fontWeight: '500', color: COLORS.labelTertiary },
  tabLabelActive: { color: COLORS.label, fontWeight: '600' },
  content: { padding: SPACING.xl, gap: SPACING.md, paddingBottom: 48 },
  searchBar: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.sm,
    marginHorizontal: SPACING.xl, marginBottom: SPACING.sm,
    backgroundColor: COLORS.surface, borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm,
    borderWidth: 1, borderColor: COLORS.separatorThin,
  },
  searchInput: { flex: 1, fontSize: 15, color: COLORS.label },
  miniTabBar: { flexGrow: 0, marginBottom: SPACING.sm },
  miniTabContent: { paddingHorizontal: SPACING.xl, gap: SPACING.sm },
  miniTab: {
    paddingHorizontal: SPACING.md, paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full, backgroundColor: COLORS.surface,
    borderWidth: 1, borderColor: COLORS.separatorThin,
  },
  miniTabActive: { backgroundColor: COLORS.primaryLight, borderColor: COLORS.primary },
  miniTabLabel: { fontSize: 13, color: COLORS.labelSecondary, fontWeight: '500' },
  miniTabLabelActive: { color: COLORS.primary, fontWeight: '600' },
})

const overviewStyles = StyleSheet.create({
  grid: { gap: SPACING.md },
  card: {
    backgroundColor: COLORS.surface, borderRadius: RADIUS.xl,
    padding: SPACING.lg, gap: SPACING.xs,
    borderLeftWidth: 4,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 6, elevation: 2,
  },
  value: { fontSize: 32, fontWeight: '800', color: COLORS.label },
  label: { fontSize: 14, color: COLORS.labelTertiary },
})

const userStyles = StyleSheet.create({
  row: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.surface, borderRadius: RADIUS.lg,
    padding: SPACING.md, gap: SPACING.sm,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04, shadowRadius: 4, elevation: 1,
  },
  info: { flex: 1, gap: 3 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  name: { fontSize: 15, fontWeight: '600', color: COLORS.label },
  adminBadge: {
    backgroundColor: COLORS.warning + '20', borderRadius: RADIUS.full,
    paddingHorizontal: 8, paddingVertical: 2,
  },
  adminBadgeText: { fontSize: 11, fontWeight: '600', color: COLORS.warning },
  meta: { fontSize: 12, color: COLORS.labelTertiary },
  adminBtn: { padding: 4 },
})

const lobbyStyles = StyleSheet.create({
  row: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.surface, borderRadius: RADIUS.lg,
    padding: SPACING.md, gap: SPACING.sm,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04, shadowRadius: 4, elevation: 1,
  },
  info: { flex: 1, gap: 3 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  game: { fontSize: 16 },
  title: { flex: 1, fontSize: 15, fontWeight: '600', color: COLORS.label },
  status: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: RADIUS.full },
  statusText: { fontSize: 11, fontWeight: '600' },
  meta: { fontSize: 12, color: COLORS.labelTertiary },
  cancelBtn: { padding: 4 },
})
