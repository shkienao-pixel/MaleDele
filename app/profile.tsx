import { useState } from 'react'
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, Alert, ActivityIndicator,
} from 'react-native'
import { useRouter } from 'expo-router'
import { useAuth } from '@/hooks/useAuth'
import { userService, authService } from '@/services/auth.service'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Avatar } from '@/components/Avatar'
import { SkillBadge } from '@/components/SkillBadge'
import {
  COLORS, SPACING, RADIUS, CITIES, DISTRICTS,
  PRESET_AVATARS, SKILL_CONFIG, GAME_CONFIG,
} from '@/constants'
import type { SkillLevel, City } from '@/lib/database.types'

const SKILLS: SkillLevel[] = ['beginner', 'intermediate', 'expert']

export default function ProfileScreen() {
  const { user, refreshUser } = useAuth()
  const router = useRouter()

  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)

  const [displayName, setDisplayName] = useState(user?.display_name ?? '')
  const [city, setCity] = useState<City>((user?.city as City) ?? 'Sydney')
  const [district, setDistrict] = useState(user?.district ?? 'CBD')
  const [skillMahjong, setSkillMahjong] = useState<SkillLevel>(
    (user?.skill_mahjong as SkillLevel) ?? 'beginner',
  )
  const [skillTexas, setSkillTexas] = useState<SkillLevel>(
    (user?.skill_texas as SkillLevel) ?? 'beginner',
  )
  const [avatar, setAvatar] = useState(user?.avatar_preset ?? '🀄')

  if (!user) return null

  const handleSave = async () => {
    if (!displayName.trim()) { Alert.alert('请填写昵称'); return }
    setSaving(true)
    try {
      await userService.update(user.id, {
        display_name: displayName.trim(),
        city,
        district,
        skill_mahjong: skillMahjong,
        skill_texas: skillTexas,
        avatar_preset: avatar,
      })
      await refreshUser()
      setEditing(false)
    } catch (e: any) {
      Alert.alert('保存失败', e.message)
    } finally {
      setSaving(false)
    }
  }

  const handleCancel = () => {
    setDisplayName(user.display_name)
    setCity(user.city as City)
    setDistrict(user.district)
    setSkillMahjong(user.skill_mahjong as SkillLevel)
    setSkillTexas(user.skill_texas as SkillLevel)
    setAvatar(user.avatar_preset ?? '🀄')
    setEditing(false)
  }

  const handleSignOut = () => {
    Alert.alert('退出登录？', '退出后需要重新验证邮箱', [
      { text: '取消', style: 'cancel' },
      {
        text: '退出', style: 'destructive', onPress: async () => {
          await authService.signOut()
          router.replace('/(auth)/login')
        },
      },
    ])
  }

  return (
    <View style={styles.container}>
      {/* 导航 */}
      <View style={styles.navbar}>
        <TouchableOpacity onPress={() => router.canGoBack() ? router.back() : router.replace('/(tabs)')} hitSlop={8}>
          <Text style={styles.back}>‹ 返回</Text>
        </TouchableOpacity>
        <Text style={styles.navTitle}>我的资料</Text>
        {editing ? (
          <TouchableOpacity onPress={handleCancel} hitSlop={8}>
            <Text style={styles.cancelBtn}>取消</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity onPress={() => setEditing(true)} hitSlop={8}>
            <Text style={styles.editBtn}>编辑</Text>
          </TouchableOpacity>
        )}
      </View>

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">

        {/* 头像 */}
        {editing ? (
          <Section label="选个头像">
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.avatarRow}>
                {PRESET_AVATARS.map(p => (
                  <TouchableOpacity
                    key={p} onPress={() => setAvatar(p)}
                    style={[styles.avatarBtn, avatar === p && styles.avatarSelected]}
                  >
                    <Text style={styles.avatarEmoji}>{p}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </Section>
        ) : (
          <View style={styles.profileHeader}>
            <Avatar user={{ ...user, avatar_preset: avatar }} size={72} />
            <View style={styles.headerInfo}>
              <Text style={styles.profileName}>{user.display_name}</Text>
              <Text style={styles.profileMeta}>{user.district} · {user.city}</Text>
              <Text style={styles.profileEmail}>{user.email}</Text>
            </View>
          </View>
        )}

        {/* 昵称（编辑模式） */}
        {editing && (
          <Section label="">
            <Input
              label="昵称"
              value={displayName}
              onChangeText={setDisplayName}
              maxLength={20}
            />
          </Section>
        )}

        {/* 城市（编辑模式） */}
        {editing && (
          <Section label="所在城市">
            <View style={styles.segmented}>
              {CITIES.map(c => (
                <TouchableOpacity
                  key={c} onPress={() => { setCity(c); setDistrict(DISTRICTS[c][0]) }}
                  style={[styles.seg, city === c && styles.segActive]}
                >
                  <Text style={[styles.segLabel, city === c && styles.segLabelActive]}>{c}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </Section>
        )}

        {/* 区域（编辑模式） */}
        {editing && (
          <Section label="所在区域">
            <View style={styles.chipRow}>
              {DISTRICTS[city].map(d => (
                <TouchableOpacity
                  key={d} onPress={() => setDistrict(d)}
                  style={[styles.chip, district === d && styles.chipActive]}
                >
                  <Text style={[styles.chipLabel, district === d && styles.chipLabelActive]}>{d}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </Section>
        )}

        {/* 技能展示（只读）*/}
        {!editing && (
          <Section label="游戏水平">
            <View style={styles.skillCard}>
              <SkillRow
                game={`${GAME_CONFIG.mahjong.emoji} ${GAME_CONFIG.mahjong.label}`}
                level={user.skill_mahjong as SkillLevel}
              />
              <View style={styles.divider} />
              <SkillRow
                game={`${GAME_CONFIG.texas.emoji} ${GAME_CONFIG.texas.label}`}
                level={user.skill_texas as SkillLevel}
              />
            </View>
          </Section>
        )}

        {/* 技能编辑 */}
        {editing && (
          <>
            <Section label="麻将水平">
              <SkillSelector value={skillMahjong} onChange={setSkillMahjong} />
            </Section>
            <Section label="德州扑克水平">
              <SkillSelector value={skillTexas} onChange={setSkillTexas} />
            </Section>
          </>
        )}

        {/* 保存按钮 */}
        {editing && (
          <Button
            label="保存"
            onPress={handleSave}
            loading={saving}
            size="lg"
            style={styles.saveBtn}
          />
        )}

        {/* 退出登录 */}
        {!editing && (
          <Button
            label="退出登录"
            onPress={handleSignOut}
            variant="ghost"
            style={styles.signOutBtn}
          />
        )}
      </ScrollView>
    </View>
  )
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={secStyles.wrapper}>
      {label ? <Text style={secStyles.label}>{label}</Text> : null}
      {children}
    </View>
  )
}

function SkillRow({ game, level }: { game: string; level: SkillLevel }) {
  const cfg = SKILL_CONFIG[level]
  return (
    <View style={srStyles.row}>
      <Text style={srStyles.game}>{game}</Text>
      <View style={[srStyles.badge, { backgroundColor: cfg.bg }]}>
        <Text style={[srStyles.badgeText, { color: cfg.color }]}>
          {cfg.emoji} {cfg.label}
        </Text>
      </View>
    </View>
  )
}

function SkillSelector({ value, onChange }: { value: SkillLevel; onChange: (v: SkillLevel) => void }) {
  return (
    <View style={styles.segmented}>
      {SKILLS.map(s => {
        const cfg = SKILL_CONFIG[s]
        return (
          <TouchableOpacity
            key={s} onPress={() => onChange(s)}
            style={[styles.seg, value === s && { backgroundColor: cfg.bg, borderColor: cfg.color }]}
          >
            <Text style={[styles.segLabel, value === s && { color: cfg.color }]}>
              {cfg.emoji} {cfg.label}
            </Text>
          </TouchableOpacity>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  navbar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: SPACING.xl, paddingTop: 56, paddingBottom: SPACING.md,
  },
  back: { fontSize: 17, color: COLORS.info, fontWeight: '500' },
  navTitle: { fontSize: 17, fontWeight: '600', color: COLORS.label },
  editBtn: { fontSize: 17, color: COLORS.info },
  cancelBtn: { fontSize: 17, color: COLORS.labelTertiary },
  content: { padding: SPACING.xl, gap: SPACING.xl, paddingBottom: 48 },

  profileHeader: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.lg,
    backgroundColor: COLORS.surface, borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 6, elevation: 2,
  },
  headerInfo: { flex: 1, gap: 3 },
  profileName: { fontSize: 20, fontWeight: '700', color: COLORS.label },
  profileMeta: { fontSize: 14, color: COLORS.labelSecondary },
  profileEmail: { fontSize: 13, color: COLORS.labelTertiary },

  avatarRow: { flexDirection: 'row', gap: SPACING.sm, paddingVertical: SPACING.xs },
  avatarBtn: {
    width: 52, height: 52, borderRadius: RADIUS.md,
    backgroundColor: COLORS.surface, alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: 'transparent',
  },
  avatarSelected: { borderColor: COLORS.primary },
  avatarEmoji: { fontSize: 28 },

  skillCard: {
    backgroundColor: COLORS.surface, borderRadius: RADIUS.xl,
    padding: SPACING.lg, gap: SPACING.sm,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 6, elevation: 2,
  },
  divider: { height: 1, backgroundColor: COLORS.separatorThin },

  segmented: { flexDirection: 'row', gap: SPACING.sm },
  seg: {
    flex: 1, paddingVertical: SPACING.sm, borderRadius: RADIUS.md,
    backgroundColor: COLORS.surface, alignItems: 'center',
    borderWidth: 1.5, borderColor: COLORS.separatorThin,
  },
  segActive: { backgroundColor: COLORS.primaryLight, borderColor: COLORS.primary },
  segLabel: { fontSize: 14, fontWeight: '600', color: COLORS.labelTertiary },
  segLabelActive: { color: COLORS.primary },

  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
  chip: {
    paddingVertical: SPACING.xs, paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.full, backgroundColor: COLORS.surface,
    borderWidth: 1, borderColor: COLORS.separatorThin,
  },
  chipActive: { backgroundColor: COLORS.primaryLight, borderColor: COLORS.primary },
  chipLabel: { fontSize: 14, color: COLORS.labelSecondary, fontWeight: '500' },
  chipLabelActive: { color: COLORS.primary, fontWeight: '600' },

  saveBtn: {},
  signOutBtn: { marginTop: SPACING.md },
})

const secStyles = StyleSheet.create({
  wrapper: { gap: SPACING.sm },
  label: {
    fontSize: 13, fontWeight: '600', color: COLORS.labelTertiary,
    textTransform: 'uppercase', letterSpacing: 0.5,
  },
})

const srStyles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  game: { fontSize: 15, color: COLORS.label, fontWeight: '500' },
  badge: {
    paddingHorizontal: SPACING.md, paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
  },
  badgeText: { fontSize: 13, fontWeight: '600' },
})
