import { useState } from 'react'
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, Alert, Platform,
} from 'react-native'
import { useRouter } from 'expo-router'
import { useAuth } from '@/hooks/useAuth'
import { lobbyService } from '@/services/lobby.service'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { COLORS, SPACING, RADIUS, GAME_CONFIG, DISTRICTS, SKILL_REQUIRED_CONFIG } from '@/constants'
import { addMockLobby } from '@/lib/mockLobbies'
import type { GameType, SkillRequired, City } from '@/lib/database.types'

// Web 使用原生 HTML datetime-local input
function DatePicker({ value, onChange }: { value: Date; onChange: (d: Date) => void }) {
  if (Platform.OS === 'web') {
    const toLocal = (d: Date) => {
      const pad = (n: number) => String(n).padStart(2, '0')
      return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
    }
    const minLocal = toLocal(new Date())
    return (
      // @ts-ignore – web-only HTML input
      <input
        type="datetime-local"
        value={toLocal(value)}
        min={minLocal}
        onChange={(e: any) => { const d = new Date(e.target.value); if (!isNaN(d.getTime())) onChange(d) }}
        style={{
          fontSize: 16, color: COLORS.label, background: COLORS.surface,
          border: `1px solid ${COLORS.separatorThin}`, borderRadius: RADIUS.md,
          padding: '10px 12px', width: '100%', outline: 'none', cursor: 'pointer',
        }}
      />
    )
  }
  // Native：懒加载，避免 web bundle 报错
  const DateTimePicker = require('@react-native-community/datetimepicker').default
  return (
    <DateTimePicker
      value={value}
      mode="datetime"
      minimumDate={new Date()}
      onChange={(_: any, date?: Date) => { if (date) onChange(date) }}
    />
  )
}

const SKILL_OPTIONS: SkillRequired[] = ['any', 'beginner', 'intermediate', 'expert']

export default function CreateLobbyScreen() {
  const { user, isMock } = useAuth()
  const router = useRouter()

  const [gameType, setGameType] = useState<GameType>('mahjong')
  const [title, setTitle] = useState('')
  const [district, setDistrict] = useState(user?.district ?? 'CBD')
  const [city] = useState<City>((user?.city as City) ?? 'Sydney')
  const [scheduledAt, setScheduledAt] = useState(new Date(Date.now() + 3600_000))
  const [maxPlayers, setMaxPlayers] = useState(GAME_CONFIG.mahjong.defaultMax)
  const [confirmedCount, setConfirmedCount] = useState(1)
  const [skillRequired, setSkillRequired] = useState<SkillRequired>('any')
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(false)

  const gameConfig = GAME_CONFIG[gameType]
  const spotsFromApp = maxPlayers - confirmedCount

  const handleGameChange = (g: GameType) => {
    setGameType(g)
    const cfg = GAME_CONFIG[g]
    setMaxPlayers(cfg.defaultMax)
    setConfirmedCount(Math.min(confirmedCount, cfg.defaultMax - 1))
  }

  const handleSubmit = async () => {
    if (!user) return
    if (!title.trim()) { Alert.alert('请填写局名称'); return }
    if (confirmedCount >= maxPlayers) {
      Alert.alert('已有人数不能等于或超过总人数', '至少要从 App 招募 1 人')
      return
    }

    // 开发测试模式：创建 mock 局并跳转
    if (isMock) {
      const newLobby = addMockLobby({
        game_type: gameType,
        title: title.trim(),
        city,
        district,
        max_players: maxPlayers,
        confirmed_count: confirmedCount,
        skill_required: skillRequired,
        scheduled_at: scheduledAt.toISOString(),
        notes: notes.trim() || null,
        host: user,
      })
      router.replace(`/lobby/${newLobby.id}`)
      return
    }

    // 最多同时发起 3 个
    const active = await lobbyService.countActiveHosted(user.id)
    if (active >= 3) {
      Alert.alert('最多同时发起 3 个局', '请先关闭一个已有的局')
      return
    }
    setLoading(true)
    try {
      const lobby = await lobbyService.create({
        game_type: gameType,
        title: title.trim(),
        city,
        district,
        max_players: maxPlayers,
        confirmed_count: confirmedCount,
        skill_required: skillRequired,
        scheduled_at: scheduledAt.toISOString(),
        notes: notes.trim() || undefined,
        host_id: user.id,
      })
      router.replace(`/lobby/${lobby.id}`)
    } catch (e: any) {
      Alert.alert('发起失败', e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <View style={styles.container}>
      {/* 导航栏 */}
      <View style={styles.navbar}>
        <TouchableOpacity onPress={() => router.canGoBack() ? router.back() : router.replace('/(tabs)')} hitSlop={8}>
          <Text style={styles.cancel}>取消</Text>
        </TouchableOpacity>
        <Text style={styles.navTitle}>发起局</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">

        {/* 游戏类型 */}
        <Section label="游戏类型">
          <View style={styles.gameRow}>
            {(Object.keys(GAME_CONFIG) as GameType[]).map(g => {
              const cfg = GAME_CONFIG[g]
              return (
                <TouchableOpacity
                  key={g}
                  style={[styles.gameBtn, gameType === g && { borderColor: cfg.color, backgroundColor: cfg.color + '10' }]}
                  onPress={() => handleGameChange(g)}
                >
                  <Text style={styles.gameEmoji}>{cfg.emoji}</Text>
                  <Text style={[styles.gameLabel, gameType === g && { color: cfg.color, fontWeight: '700' }]}>
                    {cfg.label}
                  </Text>
                  <Text style={styles.gameDesc}>{cfg.description}</Text>
                </TouchableOpacity>
              )
            })}
          </View>
        </Section>

        {/* 局名称 */}
        <Section label="">
          <Input
            label="局名称"
            placeholder={`例如：${city} ${gameConfig.label}局，欢迎新手`}
            value={title}
            onChangeText={setTitle}
            maxLength={40}
          />
        </Section>

        {/* 时间 */}
        <Section label="约定时间">
          <DatePicker value={scheduledAt} onChange={setScheduledAt} />
        </Section>

        {/* 区域 */}
        <Section label="区域">
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.chipRow}>
              {DISTRICTS[city].map(d => (
                <TouchableOpacity
                  key={d}
                  style={[styles.chip, district === d && styles.chipActive]}
                  onPress={() => setDistrict(d)}
                >
                  <Text style={[styles.chipLabel, district === d && styles.chipLabelActive]}>{d}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </Section>

        {/* 人数 */}
        <Section label="人数设置">
          <View style={styles.card}>
            <Row label="总人数">
              <Stepper
                value={maxPlayers}
                min={gameConfig.minPlayers}
                max={gameConfig.maxPlayers}
                onChange={v => { setMaxPlayers(v); setConfirmedCount(Math.min(confirmedCount, v - 1)) }}
              />
            </Row>
            <View style={styles.divider} />
            <Row label="线下已有">
              <Stepper
                value={confirmedCount}
                min={1}
                max={maxPlayers - 1}
                onChange={setConfirmedCount}
              />
            </Row>
            <View style={styles.hint}>
              <Text style={styles.hintText}>
                App 招募 <Text style={styles.hintHighlight}>{spotsFromApp} 人</Text>
              </Text>
            </View>
          </View>
        </Section>

        {/* 技能要求 */}
        <Section label="技能要求">
          <View style={styles.chipRow}>
            {SKILL_OPTIONS.map(s => (
              <TouchableOpacity
                key={s}
                style={[styles.chip, skillRequired === s && styles.chipActive]}
                onPress={() => setSkillRequired(s)}
              >
                <Text style={[styles.chipLabel, skillRequired === s && styles.chipLabelActive]}>
                  {SKILL_REQUIRED_CONFIG[s].label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </Section>

        {/* 备注 */}
        <Section label="">
          <Input
            label="备注（可选）"
            placeholder="地点提示、携带物品、其他说明…"
            value={notes}
            onChangeText={setNotes}
            multiline
            numberOfLines={3}
            maxLength={200}
            style={{ minHeight: 80, textAlignVertical: 'top' }}
          />
        </Section>

        <Button label="发起这个局" onPress={handleSubmit} loading={loading} size="lg" style={styles.submitBtn} />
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

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={rowStyles.row}>
      <Text style={rowStyles.label}>{label}</Text>
      {children}
    </View>
  )
}

function Stepper({ value, min, max, onChange }: { value: number; min: number; max: number; onChange: (v: number) => void }) {
  return (
    <View style={stepperStyles.row}>
      <TouchableOpacity
        style={[stepperStyles.btn, value <= min && stepperStyles.btnDisabled]}
        onPress={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
      >
        <Text style={stepperStyles.icon}>－</Text>
      </TouchableOpacity>
      <Text style={stepperStyles.value}>{value}</Text>
      <TouchableOpacity
        style={[stepperStyles.btn, value >= max && stepperStyles.btnDisabled]}
        onPress={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
      >
        <Text style={stepperStyles.icon}>＋</Text>
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  navbar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: SPACING.xl, paddingTop: 56, paddingBottom: SPACING.md,
  },
  cancel: { fontSize: 17, color: COLORS.info },
  navTitle: { fontSize: 17, fontWeight: '600', color: COLORS.label },
  content: { padding: SPACING.xl, gap: SPACING.xl, paddingBottom: 48 },
  gameRow: { flexDirection: 'row', gap: SPACING.md },
  gameBtn: {
    flex: 1, alignItems: 'center', padding: SPACING.lg,
    borderRadius: RADIUS.xl, backgroundColor: COLORS.surface,
    borderWidth: 2, borderColor: COLORS.separatorThin, gap: SPACING.xs,
  },
  gameEmoji: { fontSize: 32 },
  gameLabel: { fontSize: 15, fontWeight: '600', color: COLORS.labelSecondary },
  gameDesc: { fontSize: 12, color: COLORS.labelTertiary, textAlign: 'center' },
  timeBtn: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.sm,
    backgroundColor: COLORS.surface, borderRadius: RADIUS.md,
    padding: SPACING.md, borderWidth: 1, borderColor: COLORS.separatorThin,
  },
  timeIcon: { fontSize: 18 },
  timeText: { fontSize: 16, color: COLORS.label, fontWeight: '500' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
  chip: {
    paddingHorizontal: SPACING.md, paddingVertical: SPACING.xs + 2,
    borderRadius: RADIUS.full, backgroundColor: COLORS.surface,
    borderWidth: 1, borderColor: COLORS.separatorThin,
  },
  chipActive: { backgroundColor: COLORS.primaryLight, borderColor: COLORS.primary },
  chipLabel: { fontSize: 14, color: COLORS.labelSecondary, fontWeight: '500' },
  chipLabelActive: { color: COLORS.primary, fontWeight: '600' },
  card: {
    backgroundColor: COLORS.surface, borderRadius: RADIUS.xl,
    padding: SPACING.lg, gap: SPACING.sm,
    borderWidth: 1, borderColor: COLORS.separatorThin,
  },
  divider: { height: 1, backgroundColor: COLORS.separatorThin },
  hint: { paddingTop: SPACING.xs },
  hintText: { fontSize: 13, color: COLORS.labelTertiary, textAlign: 'center' },
  hintHighlight: { color: COLORS.primary, fontWeight: '700' },
  submitBtn: { marginTop: SPACING.sm },
})

const secStyles = StyleSheet.create({
  wrapper: { gap: SPACING.sm },
  label: { fontSize: 13, fontWeight: '600', color: COLORS.labelTertiary, textTransform: 'uppercase', letterSpacing: 0.5 },
})

const rowStyles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  label: { fontSize: 15, color: COLORS.label, fontWeight: '500' },
})

const stepperStyles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  btn: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: COLORS.surfaceRaised, alignItems: 'center', justifyContent: 'center',
  },
  btnDisabled: { opacity: 0.35 },
  icon: { fontSize: 18, color: COLORS.label, lineHeight: 22 },
  value: { fontSize: 18, fontWeight: '700', color: COLORS.label, minWidth: 28, textAlign: 'center' },
})
