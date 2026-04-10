import { useState } from 'react'
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, Alert, ActivityIndicator, Modal, Platform,
} from 'react-native'
import { useRouter, useLocalSearchParams } from 'expo-router'
import { useAuth } from '@/hooks/useAuth'
import { useLobbyDetail } from '@/hooks/useLobbyDetail'
import { lobbyService } from '@/services/lobby.service'
import { updateMockLobby, mockJoinLobby, mockLeaveLobby } from '@/lib/mockLobbies'
import { MemberRow } from '@/components/MemberRow'
import { GameBadge } from '@/components/GameBadge'
import { SkillBadge } from '@/components/SkillBadge'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { AppIcon } from '@/components/AppIcon'
import { COLORS, SPACING, RADIUS, SKILL_REQUIRED_CONFIG, SKILL_REQUIRED_CONFIG as SRC } from '@/constants'
import type { SkillRequired } from '@/lib/database.types'

const SKILL_OPTIONS: SkillRequired[] = ['any', 'beginner', 'intermediate', 'expert']

function DatePicker({ value, onChange }: { value: Date; onChange: (d: Date) => void }) {
  if (Platform.OS === 'web') {
    const pad = (n: number) => String(n).padStart(2, '0')
    const toLocal = (d: Date) =>
      `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
    return (
      // @ts-ignore
      <input
        type="datetime-local"
        value={toLocal(value)}
        min={toLocal(new Date())}
        onChange={(e: any) => { const d = new Date(e.target.value); if (!isNaN(d.getTime())) onChange(d) }}
        style={{
          fontSize: 16, color: COLORS.label, background: COLORS.surface,
          border: `1px solid ${COLORS.separatorThin}`, borderRadius: RADIUS.md,
          padding: '10px 12px', width: '100%', outline: 'none', cursor: 'pointer',
        }}
      />
    )
  }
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

export default function LobbyDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { user, isMock } = useAuth()
  const { lobby, loading, refresh } = useLobbyDetail(id)
  const router = useRouter()
  const [acting, setActing] = useState(false)

  // 编辑状态
  const [editVisible, setEditVisible] = useState(false)
  const [editTitle, setEditTitle] = useState('')
  const [editNotes, setEditNotes] = useState('')
  const [editDate, setEditDate] = useState(new Date())
  const [editSkill, setEditSkill] = useState<SkillRequired>('any')
  const [editSaving, setEditSaving] = useState(false)

  const openEdit = () => {
    if (!lobby) return
    setEditTitle(lobby.title)
    setEditNotes(lobby.notes ?? '')
    setEditDate(new Date(lobby.scheduled_at))
    setEditSkill(lobby.skill_required as SkillRequired)
    setEditVisible(true)
  }

  const handleEditSave = async () => {
    if (!editTitle.trim()) { Alert.alert('请填写标题'); return }
    setEditSaving(true)
    try {
      if (isMock) {
        updateMockLobby(id, {
          title: editTitle.trim(),
          notes: editNotes.trim() || null,
          scheduled_at: editDate.toISOString(),
          skill_required: editSkill,
        })
      } else {
        await lobbyService.update(id, {
          title: editTitle.trim(),
          notes: editNotes.trim() || undefined,
          scheduled_at: editDate.toISOString(),
          skill_required: editSkill,
        })
      }
      await refresh()
      setEditVisible(false)
    } catch (e: any) {
      Alert.alert('保存失败', e.message)
    } finally {
      setEditSaving(false)
    }
  }

  if (loading) {
    return <View style={styles.center}><ActivityIndicator color={COLORS.primary} /></View>
  }

  if (!lobby) {
    return (
      <View style={styles.center}>
        <Text style={{ color: COLORS.labelTertiary, fontSize: 15 }}>找不到这个局</Text>
        <TouchableOpacity onPress={() => router.replace('/(tabs)')} style={{ marginTop: 16 }}>
          <Text style={{ color: COLORS.info, fontSize: 15 }}>返回首页</Text>
        </TouchableOpacity>
      </View>
    )
  }

  const isHost = user?.id === lobby.host_id
  const isMember = lobby.members.some(m => m.user_id === user?.id)
  const canJoin = !isMember && !isHost && lobby.status === 'open' && lobby.spots_left > 0
  const isLocked = lobby.status === 'locked'

  const scheduledDate = new Date(lobby.scheduled_at)
  const dateStr = scheduledDate.toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' })
  const timeStr = scheduledDate.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })

  const handleJoin = async () => {
    if (!user) return
    setActing(true)
    try {
      if (isMock) {
        mockJoinLobby(id, user)
      } else {
        await lobbyService.join(id, user.id)
      }
      await refresh()
    } catch (e: any) {
      Alert.alert('加入失败', e.message)
    } finally {
      setActing(false)
    }
  }

  const handleLeave = async () => {
    if (!user) return
    Alert.alert('退出这个局？', '退出后将无法查看群聊记录', [
      { text: '取消', style: 'cancel' },
      {
        text: '退出', style: 'destructive', onPress: async () => {
          setActing(true)
          try {
            if (isMock) {
              mockLeaveLobby(id, user.id)
              router.canGoBack() ? router.back() : router.replace('/(tabs)')
            } else {
              await lobbyService.leave(id, user.id)
              router.canGoBack() ? router.back() : router.replace('/(tabs)')
            }
          } catch (e: any) {
            Alert.alert('退出失败', e.message)
            setActing(false)
          }
        },
      },
    ])
  }

  const handleAdjustConfirmed = async (newCount: number) => {
    if (newCount < 1 || newCount >= lobby.max_players) return
    try {
      if (isMock) {
        const appCount = lobby.app_member_count
        updateMockLobby(id, {
          confirmed_count: newCount,
          total_count: newCount + appCount,
          spots_left: lobby.max_players - newCount - appCount,
        })
      } else {
        await lobbyService.updateConfirmedCount(id, newCount)
      }
      await refresh()
    } catch (e: any) {
      Alert.alert('更新失败', e.message)
    }
  }

  const handleToggleLock = async () => {
    const newStatus = isLocked ? 'open' : 'locked'
    setActing(true)
    try {
      if (isMock) {
        updateMockLobby(id, { status: newStatus })
      } else {
        await lobbyService.updateStatus(id, newStatus)
      }
      await refresh()
    } catch (e: any) {
      Alert.alert('操作失败', e.message)
    } finally {
      setActing(false)
    }
  }

  const handleFinish = () => {
    Alert.alert('结束这个局？', '结束后将从列表消失', [
      { text: '取消', style: 'cancel' },
      {
        text: '结束', style: 'destructive', onPress: async () => {
          setActing(true)
          try {
            if (isMock) {
              updateMockLobby(id, { status: 'finished' })
            } else {
              await lobbyService.updateStatus(id, 'finished')
            }
            router.canGoBack() ? router.back() : router.replace('/(tabs)')
          } catch (e: any) {
            Alert.alert('操作失败', e.message)
            setActing(false)
          }
        },
      },
    ])
  }

  const handleKick = (targetId: string, name: string) => {
    Alert.alert(`移除 ${name}？`, '对方将无法继续查看群聊', [
      { text: '取消', style: 'cancel' },
      {
        text: '移除', style: 'destructive', onPress: async () => {
          try {
            await lobbyService.kickMember(id, targetId)
            await refresh()
          } catch (e: any) {
            Alert.alert('移除失败', e.message)
          }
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
        {isHost && (
          <View style={styles.navActions}>
            <TouchableOpacity onPress={openEdit} hitSlop={8} style={styles.editIconBtn}>
              <AppIcon name="create-outline" size={22} color={COLORS.info} />
            </TouchableOpacity>
            <TouchableOpacity onPress={handleFinish} hitSlop={8}>
              <Text style={styles.finish}>结束局</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* 编辑局 Modal */}
      <Modal visible={editVisible} animationType="slide" presentationStyle="formSheet" onRequestClose={() => setEditVisible(false)}>
        <View style={editStyles.container}>
          <View style={editStyles.header}>
            <TouchableOpacity onPress={() => setEditVisible(false)} hitSlop={8}>
              <Text style={editStyles.cancel}>取消</Text>
            </TouchableOpacity>
            <Text style={editStyles.title}>编辑局</Text>
            <TouchableOpacity onPress={handleEditSave} hitSlop={8} disabled={editSaving}>
              <Text style={[editStyles.save, editSaving && { opacity: 0.4 }]}>保存</Text>
            </TouchableOpacity>
          </View>
          <ScrollView contentContainerStyle={editStyles.content} keyboardShouldPersistTaps="handled">
            <Input label="标题" value={editTitle} onChangeText={setEditTitle} maxLength={40} />

            <View style={editStyles.field}>
              <Text style={editStyles.fieldLabel}>时间</Text>
              <DatePicker value={editDate} onChange={setEditDate} />
            </View>

            <View style={editStyles.field}>
              <Text style={editStyles.fieldLabel}>技能要求</Text>
              <View style={editStyles.skillRow}>
                {SKILL_OPTIONS.map(s => (
                  <TouchableOpacity
                    key={s}
                    style={[editStyles.skillBtn, editSkill === s && editStyles.skillBtnActive]}
                    onPress={() => setEditSkill(s)}
                  >
                    <Text style={[editStyles.skillLabel, editSkill === s && editStyles.skillLabelActive]}>
                      {SRC[s].label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <Input
              label="备注（可选）"
              value={editNotes}
              onChangeText={setEditNotes}
              multiline
              numberOfLines={3}
              maxLength={200}
              style={{ minHeight: 80, textAlignVertical: 'top' }}
            />
          </ScrollView>
        </View>
      </Modal>

      <ScrollView contentContainerStyle={styles.content}>
        {/* 局标题 */}
        <View style={styles.titleSection}>
          <GameBadge type={lobby.game_type} />
          <Text style={styles.title}>{lobby.title}</Text>
          <View style={styles.metaRow}>
            <Text style={styles.meta}>📍 {lobby.district} · {lobby.city}</Text>
          </View>
          <View style={styles.metaRow}>
            <Text style={styles.meta}>🕐 {dateStr} {timeStr}</Text>
          </View>
          {lobby.skill_required !== 'any' && (
            <View style={styles.metaRow}>
              <SkillBadge level={lobby.skill_required as any} size="sm" />
            </View>
          )}
        </View>

        {/* 人数进度 */}
        <View style={styles.progressCard}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressTitle}>人数</Text>
            <Text style={[styles.spotsText, lobby.spots_left === 0 && styles.spotsTextFull]}>
              {lobby.spots_left === 0 ? '已满' : `还差 ${lobby.spots_left} 人`}
            </Text>
          </View>
          <View style={styles.dotRow}>
            {Array.from({ length: lobby.max_players }).map((_, i) => {
              const isConfirmed = i < lobby.confirmed_count
              const isApp = i >= lobby.confirmed_count && i < lobby.total_count
              return (
                <View key={i} style={[
                  styles.dot,
                  isConfirmed && styles.dotConfirmed,
                  isApp && styles.dotApp,
                ]} />
              )
            })}
          </View>
          <View style={styles.legendRow}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, styles.dotConfirmed]} />
              {isHost ? (
                <View style={styles.confirmedAdjust}>
                  <Text style={styles.legendLabel}>线下已有</Text>
                  <TouchableOpacity
                    style={styles.adjBtn}
                    onPress={() => handleAdjustConfirmed(lobby.confirmed_count - 1)}
                    disabled={lobby.confirmed_count <= 1}
                  >
                    <Text style={styles.adjIcon}>－</Text>
                  </TouchableOpacity>
                  <Text style={styles.adjValue}>{lobby.confirmed_count}</Text>
                  <TouchableOpacity
                    style={styles.adjBtn}
                    onPress={() => handleAdjustConfirmed(lobby.confirmed_count + 1)}
                    disabled={lobby.confirmed_count >= lobby.max_players - 1}
                  >
                    <Text style={styles.adjIcon}>＋</Text>
                  </TouchableOpacity>
                  <Text style={styles.legendLabel}>人</Text>
                </View>
              ) : (
                <Text style={styles.legendLabel}>线下已有 {lobby.confirmed_count} 人</Text>
              )}
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, styles.dotApp]} />
              <Text style={styles.legendLabel}>App 加入 {lobby.app_member_count} 人</Text>
            </View>
          </View>
        </View>

        {/* 备注 */}
        {lobby.notes && (
          <View style={styles.notesCard}>
            <Text style={styles.notesLabel}>备注</Text>
            <Text style={styles.notesText}>{lobby.notes}</Text>
          </View>
        )}

        {/* 成员列表 */}
        <View style={styles.membersSection}>
          <Text style={styles.sectionLabel}>App 成员</Text>
          {lobby.members.length === 0 ? (
            <Text style={styles.emptyMembers}>还没有人从 App 加入</Text>
          ) : (
            lobby.members.map(m => (
              <MemberRow
                key={m.user_id}
                user={m.user}
                gameType={lobby.game_type}
                isHost={m.user_id === lobby.host_id}
                canKick={isHost && m.user_id !== user?.id}
                onKick={() => handleKick(m.user_id, m.user.display_name)}
              />
            ))
          )}
        </View>

        {/* 主人操作 */}
        {isHost && (
          <View style={styles.hostActions}>
            <Button
              label={isLocked ? '🔓 解锁局' : '🔒 锁局'}
              onPress={handleToggleLock}
              variant="secondary"
              loading={acting}
            />
          </View>
        )}
      </ScrollView>

      {/* 底部操作栏 */}
      <View style={styles.bottomBar}>
        {canJoin && (
          <Button label="加入这个局" onPress={handleJoin} loading={acting} size="lg" style={styles.actionBtn} />
        )}
        {(isMember || isHost) && (
          <Button
            label="进入群聊 💬"
            onPress={() => router.push(`/lobby/${id}/chat`)}
            size="lg"
            style={styles.actionBtn}
          />
        )}
        {isMember && !isHost && (
          <Button label="退出" onPress={handleLeave} variant="ghost" style={styles.leaveBtn} />
        )}
        {!canJoin && !isMember && !isHost && (
          <Text style={styles.closedText}>
            {isLocked ? '🔒 发起人已锁局' : lobby.spots_left === 0 ? '人数已满' : '局已结束'}
          </Text>
        )}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  navbar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: SPACING.xl, paddingTop: 56, paddingBottom: SPACING.md,
  },
  navActions: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  editIconBtn: { padding: 2 },
  back: { fontSize: 17, color: COLORS.info, fontWeight: '500' },
  finish: { fontSize: 15, color: COLORS.primary },
  content: { padding: SPACING.xl, gap: SPACING.lg, paddingBottom: 120 },
  titleSection: { gap: SPACING.sm },
  title: { fontSize: 24, fontWeight: '700', color: COLORS.label },
  metaRow: { flexDirection: 'row', alignItems: 'center' },
  meta: { fontSize: 15, color: COLORS.labelTertiary },
  progressCard: {
    backgroundColor: COLORS.surface, borderRadius: RADIUS.xl,
    padding: SPACING.lg, gap: SPACING.sm,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 6, elevation: 2,
  },
  progressHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  progressTitle: { fontSize: 15, fontWeight: '600', color: COLORS.label },
  spotsText: { fontSize: 15, fontWeight: '700', color: COLORS.success },
  spotsTextFull: { color: COLORS.labelTertiary },
  dotRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  dot: {
    width: 16, height: 16, borderRadius: 8,
    backgroundColor: COLORS.separatorThin,
    borderWidth: 1, borderColor: COLORS.separator,
  },
  dotConfirmed: { backgroundColor: COLORS.labelQuaternary, borderColor: COLORS.labelQuaternary },
  dotApp: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  legendRow: { flexDirection: 'row', gap: SPACING.lg, flexWrap: 'wrap' },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: SPACING.xs },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendLabel: { fontSize: 12, color: COLORS.labelTertiary },
  confirmedAdjust: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  adjBtn: {
    width: 22, height: 22, borderRadius: 11,
    backgroundColor: COLORS.surfaceRaised, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: COLORS.separator,
  },
  adjIcon: { fontSize: 14, color: COLORS.label, lineHeight: 18 },
  adjValue: { fontSize: 13, fontWeight: '700', color: COLORS.label, minWidth: 16, textAlign: 'center' },
  notesCard: {
    backgroundColor: COLORS.surface, borderRadius: RADIUS.xl,
    padding: SPACING.lg, gap: SPACING.xs,
  },
  notesLabel: { fontSize: 13, fontWeight: '600', color: COLORS.labelTertiary },
  notesText: { fontSize: 15, color: COLORS.label, lineHeight: 22 },
  membersSection: { gap: SPACING.sm },
  sectionLabel: { fontSize: 13, fontWeight: '600', color: COLORS.labelTertiary, textTransform: 'uppercase', letterSpacing: 0.5 },
  emptyMembers: { fontSize: 14, color: COLORS.labelTertiary, paddingVertical: SPACING.md },
  hostActions: { gap: SPACING.sm },
  bottomBar: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    backgroundColor: COLORS.bg,
    paddingHorizontal: SPACING.xl, paddingBottom: 36, paddingTop: SPACING.md,
    borderTopWidth: 1, borderTopColor: COLORS.separatorThin,
    gap: SPACING.sm,
  },
  actionBtn: {},
  leaveBtn: {},
  closedText: {
    textAlign: 'center', fontSize: 15,
    color: COLORS.labelTertiary, paddingVertical: SPACING.md,
  },
})

const editStyles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: SPACING.xl, paddingTop: 20, paddingBottom: SPACING.md,
    borderBottomWidth: 1, borderBottomColor: COLORS.separatorThin,
  },
  cancel: { fontSize: 16, color: COLORS.labelTertiary },
  title:  { fontSize: 17, fontWeight: '600', color: COLORS.label },
  save:   { fontSize: 16, fontWeight: '600', color: COLORS.info },
  content: { padding: SPACING.xl, gap: SPACING.xl, paddingBottom: 48 },
  field: { gap: SPACING.sm },
  fieldLabel: {
    fontSize: 13, fontWeight: '500', color: COLORS.labelSecondary,
  },
  skillRow: { flexDirection: 'row', gap: SPACING.sm },
  skillBtn: {
    flex: 1, paddingVertical: SPACING.sm, borderRadius: RADIUS.md,
    backgroundColor: COLORS.surface, alignItems: 'center',
    borderWidth: 1.5, borderColor: COLORS.separatorThin,
  },
  skillBtnActive: { backgroundColor: COLORS.primaryLight, borderColor: COLORS.primary },
  skillLabel: { fontSize: 13, fontWeight: '600', color: COLORS.labelTertiary },
  skillLabelActive: { color: COLORS.primary },
})
