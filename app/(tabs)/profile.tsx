import { useState } from 'react'
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, Alert,
} from 'react-native'
import { useRouter } from 'expo-router'
import { useAuth } from '@/hooks/useAuth'
import { userService, authService } from '@/services/auth.service'
import { AppIcon } from '@/components/AppIcon'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Avatar } from '@/components/Avatar'
import {
  COLORS, SPACING, RADIUS, CITIES, DISTRICTS,
  PRESET_AVATARS, SKILL_CONFIG, GAME_CONFIG,
} from '@/constants'
import type { SkillLevel, City } from '@/lib/database.types'

const SKILLS: SkillLevel[] = ['beginner', 'intermediate', 'expert']

export default function ProfileTabScreen() {
  const { user, refreshUser } = useAuth()
  const router = useRouter()

  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)

  const [displayName, setDisplayName] = useState(user?.display_name ?? '')
  const [city, setCity] = useState<City>((user?.city as City) ?? 'Sydney')
  const [district, setDistrict] = useState(user?.district ?? 'CBD')
  const [skillMahjong, setSkillMahjong] = useState<SkillLevel>((user?.skill_mahjong as SkillLevel) ?? 'beginner')
  const [skillTexas, setSkillTexas] = useState<SkillLevel>((user?.skill_texas as SkillLevel) ?? 'beginner')
  const [avatar, setAvatar] = useState(user?.avatar_preset ?? '🀄')

  if (!user) return null

  const handleSave = async () => {
    if (!displayName.trim()) { Alert.alert('请填写昵称'); return }
    setSaving(true)
    try {
      await userService.update(user.id, {
        display_name: displayName.trim(),
        city, district,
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
    Alert.alert('退出登录？', '', [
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
      <View style={styles.navbar}>
        <Text style={styles.navTitle}>我的</Text>
        {editing ? (
          <TouchableOpacity onPress={handleCancel}>
            <Text style={styles.cancelBtn}>取消</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity onPress={() => setEditing(true)} style={styles.editIconBtn}>
            <AppIcon name="create-outline" size={22} color={COLORS.info} />
          </TouchableOpacity>
        )}
      </View>

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">

        {/* 头像选择 */}
        {editing ? (
          <Section label="选个头像">
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.avatarRow}>
                {PRESET_AVATARS.map(p => (
                  <TouchableOpacity key={p} onPress={() => setAvatar(p)}
                    style={[styles.avatarBtn, avatar === p && styles.avatarSelected]}>
                    <Text style={styles.avatarEmoji}>{p}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </Section>
        ) : (
          <View style={styles.profileCard}>
            <Avatar user={{ ...user, avatar_preset: avatar }} size={68} />
            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>{user.display_name}</Text>
              <View style={styles.profileMetaRow}>
                <AppIcon name="location-outline" size={13} color={COLORS.labelTertiary} />
                <Text style={styles.profileMeta}>{user.district} · {user.city}</Text>
              </View>
              <View style={styles.profileMetaRow}>
                <AppIcon name="mail-outline" size={13} color={COLORS.labelTertiary} />
                <Text style={styles.profileMeta}>{user.email}</Text>
              </View>
            </View>
          </View>
        )}

        {editing && (
          <Section label="">
            <Input label="昵称" value={displayName} onChangeText={setDisplayName} maxLength={20} />
          </Section>
        )}

        {editing && (
          <Section label="所在城市">
            <View style={styles.segmented}>
              {CITIES.map(c => (
                <TouchableOpacity key={c}
                  onPress={() => { setCity(c); setDistrict(DISTRICTS[c][0]) }}
                  style={[styles.seg, city === c && styles.segActive]}>
                  <Text style={[styles.segLabel, city === c && styles.segLabelActive]}>{c}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </Section>
        )}

        {editing && (
          <Section label="所在区域">
            <View style={styles.chipRow}>
              {DISTRICTS[city].map(d => (
                <TouchableOpacity key={d} onPress={() => setDistrict(d)}
                  style={[styles.chip, district === d && styles.chipActive]}>
                  <Text style={[styles.chipLabel, district === d && styles.chipLabelActive]}>{d}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </Section>
        )}

        {/* 游戏水平 */}
        {!editing ? (
          <Section label="游戏水平">
            <View style={styles.skillCard}>
              <SkillRow game={`${GAME_CONFIG.mahjong.emoji} ${GAME_CONFIG.mahjong.label}`} level={user.skill_mahjong as SkillLevel} />
              <View style={styles.divider} />
              <SkillRow game={`${GAME_CONFIG.texas.emoji} ${GAME_CONFIG.texas.label}`} level={user.skill_texas as SkillLevel} />
            </View>
          </Section>
        ) : (
          <>
            <Section label="麻将水平">
              <SkillSelector value={skillMahjong} onChange={setSkillMahjong} />
            </Section>
            <Section label="德州扑克水平">
              <SkillSelector value={skillTexas} onChange={setSkillTexas} />
            </Section>
          </>
        )}

        {editing && (
          <Button label="保存" onPress={handleSave} loading={saving} size="lg" />
        )}

        {!editing && user.is_admin && (
          <TouchableOpacity style={styles.adminRow} onPress={() => router.push('/admin')}>
            <AppIcon name="shield-checkmark-outline" size={20} color={COLORS.warning} />
            <Text style={styles.adminRowLabel}>管理后台</Text>
            <AppIcon name="chevron-forward" size={16} color={COLORS.labelQuaternary} />
          </TouchableOpacity>
        )}

        {!editing && (
          <TouchableOpacity style={styles.signOutRow} onPress={handleSignOut}>
            <AppIcon name="log-out-outline" size={20} color={COLORS.primary} />
            <Text style={styles.signOutLabel}>退出登录</Text>
          </TouchableOpacity>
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
        <Text style={[srStyles.text, { color: cfg.color }]}>{cfg.emoji} {cfg.label}</Text>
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
          <TouchableOpacity key={s} onPress={() => onChange(s)}
            style={[styles.seg, value === s && { backgroundColor: cfg.bg, borderColor: cfg.color }]}>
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
  navTitle: { fontSize: 24, fontWeight: '800', color: COLORS.label, letterSpacing: -0.5 },
  editIconBtn: { padding: 4 },
  cancelBtn: { fontSize: 16, color: COLORS.labelTertiary },
  content: { padding: SPACING.xl, gap: SPACING.xl, paddingBottom: 48 },

  profileCard: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.lg,
    backgroundColor: COLORS.surface, borderRadius: RADIUS.xl, padding: SPACING.lg,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 6, elevation: 2,
  },
  profileInfo: { flex: 1, gap: 5 },
  profileName: { fontSize: 20, fontWeight: '700', color: COLORS.label },
  profileMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  profileMeta: { fontSize: 13, color: COLORS.labelTertiary },

  avatarRow: { flexDirection: 'row', gap: SPACING.sm, paddingVertical: SPACING.xs },
  avatarBtn: {
    width: 52, height: 52, borderRadius: RADIUS.md,
    backgroundColor: COLORS.surface, alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: 'transparent',
  },
  avatarSelected: { borderColor: COLORS.primary },
  avatarEmoji: { fontSize: 28 },

  skillCard: {
    backgroundColor: COLORS.surface, borderRadius: RADIUS.xl, padding: SPACING.lg,
    gap: SPACING.sm, shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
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

  adminRow: {
    flexDirection: 'row', alignItems: 'center',
    gap: SPACING.sm, paddingVertical: SPACING.md,
    backgroundColor: COLORS.surface, borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.lg,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04, shadowRadius: 4, elevation: 1,
  },
  adminRowLabel: { flex: 1, fontSize: 15, fontWeight: '500', color: COLORS.warning },
  signOutRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: SPACING.sm, paddingVertical: SPACING.lg, marginTop: SPACING.md,
  },
  signOutLabel: { fontSize: 16, color: COLORS.primary, fontWeight: '500' },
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
  badge: { paddingHorizontal: SPACING.md, paddingVertical: SPACING.xs, borderRadius: RADIUS.full },
  text: { fontSize: 13, fontWeight: '600' },
})
