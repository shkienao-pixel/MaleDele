import { useState } from 'react'
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, Alert, Platform,
} from 'react-native'
import { useRouter } from 'expo-router'
import { supabase } from '@/lib/supabase'
import { userService } from '@/services/auth.service'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { COLORS, SPACING, RADIUS, CITIES, DISTRICTS, PRESET_AVATARS, SKILL_CONFIG } from '@/constants'
import type { SkillLevel, City } from '@/lib/database.types'

const SKILLS: SkillLevel[] = ['beginner', 'intermediate', 'expert']

export default function OnboardingScreen() {
  const [displayName, setDisplayName] = useState('')
  const [city, setCity] = useState<City>('Sydney')
  const [district, setDistrict] = useState('CBD')
  const [skillMahjong, setSkillMahjong] = useState<SkillLevel>('beginner')
  const [skillTexas, setSkillTexas] = useState<SkillLevel>('beginner')
  const [avatar, setAvatar] = useState('🀄')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleDone = async () => {
    if (!displayName.trim()) { Alert.alert('请填写昵称'); return }
    setLoading(true)
    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) throw new Error('未登录')
      await userService.create({
        id: session.user.id,
        email: session.user.email!,
        display_name: displayName.trim(),
        city,
        district,
        skill_mahjong: skillMahjong,
        skill_texas: skillTexas,
        avatar_preset: avatar,
      })
      router.replace('/')
    } catch (e: any) {
      Alert.alert('保存失败', e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>完善资料</Text>
      <Text style={styles.subtitle}>让大家知道你是谁</Text>

      {/* 头像选择 */}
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

      {/* 昵称 */}
      <Section label="">
        <Input label="昵称" placeholder="你的游戏名" value={displayName} onChangeText={setDisplayName} maxLength={20} />
      </Section>

      {/* 城市 */}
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

      {/* 区域 */}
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

      {/* 技能 */}
      <Section label="麻将水平">
        <SkillSelector value={skillMahjong} onChange={setSkillMahjong} />
      </Section>
      <Section label="德州扑克水平">
        <SkillSelector value={skillTexas} onChange={setSkillTexas} />
      </Section>

      <Button label="完成" onPress={handleDone} loading={loading} size="lg" style={styles.doneBtn} />
    </ScrollView>
  )
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={sectionStyles.wrapper}>
      {label ? <Text style={sectionStyles.label}>{label}</Text> : null}
      {children}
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
  content: { padding: SPACING.xl, paddingTop: 60, gap: SPACING.xl },
  title: { fontSize: 28, fontWeight: '700', color: COLORS.label },
  subtitle: { fontSize: 16, color: COLORS.labelTertiary, marginTop: -SPACING.lg },
  avatarRow: { flexDirection: 'row', gap: SPACING.sm, paddingVertical: SPACING.xs },
  avatarBtn: {
    width: 52, height: 52, borderRadius: RADIUS.md,
    backgroundColor: COLORS.surface, alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: 'transparent',
  },
  avatarSelected: { borderColor: COLORS.primary },
  avatarEmoji: { fontSize: 28 },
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
  doneBtn: { marginTop: SPACING.md, marginBottom: SPACING.xxxl },
})

const sectionStyles = StyleSheet.create({
  wrapper: { gap: SPACING.sm },
  label: { fontSize: 13, fontWeight: '600', color: COLORS.labelSecondary, textTransform: 'uppercase', letterSpacing: 0.5 },
})
