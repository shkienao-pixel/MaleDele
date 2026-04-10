import { useState, useRef, useEffect, useMemo } from 'react'
import {
  View, Text, FlatList, TextInput, TouchableOpacity,
  StyleSheet, KeyboardAvoidingView, Platform, Image,
  ActivityIndicator, Alert,
} from 'react-native'
import { useRouter, useLocalSearchParams } from 'expo-router'
import * as ImagePicker from 'expo-image-picker'
import { useAuth } from '@/hooks/useAuth'
import { useChat } from '@/hooks/useChat'
import { Avatar } from '@/components/Avatar'
import { COLORS, SPACING, RADIUS } from '@/constants'
import type { ChatMessage } from '@/hooks/useChat'

// ─── 日期分割线类型 ───────────────────────────────────────
type DateDivider = { _type: 'divider'; id: string; label: string }
type ListItem = (ChatMessage & { _type: 'message' }) | DateDivider

/** 将消息数组转换为带日期分割线的列表 */
function buildListData(messages: ChatMessage[]): ListItem[] {
  const items: ListItem[] = []
  let lastDateKey = ''

  for (const msg of messages) {
    const dateKey = toDateKey(msg.created_at)
    if (dateKey !== lastDateKey) {
      items.push({ _type: 'divider', id: `divider-${dateKey}`, label: formatDateLabel(dateKey) })
      lastDateKey = dateKey
    }
    items.push({ ...msg, _type: 'message' })
  }
  return items
}

/** 返回 "YYYY-MM-DD" 作为同一天的 key */
function toDateKey(iso: string): string {
  return iso.slice(0, 10)
}

/** 把 dateKey 转成可读标签：今天 / 昨天 / M月D日 / YYYY年M月D日 */
function formatDateLabel(dateKey: string): string {
  const d = new Date(dateKey + 'T00:00:00')
  const today = new Date(); today.setHours(0, 0, 0, 0)
  const diff = Math.round((today.getTime() - d.getTime()) / 86400000)
  if (diff === 0) return '今天'
  if (diff === 1) return '昨天'
  const sameYear = d.getFullYear() === today.getFullYear()
  if (sameYear) return `${d.getMonth() + 1}月${d.getDate()}日`
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`
}

export default function ChatScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { user } = useAuth()
  const { messages, loading, sendText, sendImage, retrySend } = useChat(id, user)
  const router = useRouter()
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)
  const listRef = useRef<FlatList>(null)

  // 插入日期分割线
  const listData = useMemo(() => buildListData(messages), [messages])

  // 新消息到达时滚动到底部
  useEffect(() => {
    if (listData.length > 0) {
      setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100)
    }
  }, [listData.length])

  const handleSend = async () => {
    const trimmed = text.trim()
    if (!trimmed || sending) return
    setText('')
    setSending(true)
    try {
      await sendText(trimmed)
    } catch {
      setText(trimmed)
      Alert.alert('发送失败', '网络异常，请重试')
    } finally {
      setSending(false)
    }
  }

  const handleImage = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync()
    if (!perm.granted) {
      Alert.alert('需要相册权限')
      return
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
    })
    if (result.canceled) return
    setSending(true)
    try {
      await sendImage(result.assets[0].uri)
    } catch {
      Alert.alert('图片发送失败', '上传失败，请重试')
    } finally {
      setSending(false)
    }
  }

  const renderItem = ({ item, index }: { item: ListItem; index: number }) => {
    // ── 日期分割线 ──
    if (item._type === 'divider') {
      return (
        <View style={styles.dividerRow}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerLabel}>{item.label}</Text>
          <View style={styles.dividerLine} />
        </View>
      )
    }

    // ── 消息气泡 ──
    const isMine = item.user_id === user?.id
    // 找上一条真实消息（跳过分割线）
    const prevMsg = (() => {
      for (let i = index - 1; i >= 0; i--) {
        if (listData[i]._type === 'message') return listData[i] as ListItem & { _type: 'message' }
      }
      return null
    })()
    const showSender = !isMine && prevMsg?.user_id !== item.user_id

    return (
      <View style={[styles.row, isMine && styles.rowMine]}>
        {/* 对方头像占位 */}
        {!isMine && (
          <View style={styles.avatarSlot}>
            {showSender ? <Avatar user={item.user} size={32} /> : <View style={{ width: 32 }} />}
          </View>
        )}

        <View style={styles.bubbleGroup}>
          {/* 对方名字 */}
          {showSender && (
            <Text style={styles.senderName}>{item.user.display_name}</Text>
          )}

          {/* 消息内容 */}
          {item.image_url ? (
            <View style={[item._status === 'pending' && styles.pendingOpacity]}>
              <Image source={{ uri: item.image_url }} style={styles.msgImage} resizeMode="cover" />
            </View>
          ) : (
            <View style={[
              styles.bubble,
              isMine ? styles.bubbleMine : styles.bubbleOther,
              item._status === 'failed' && styles.bubbleFailed,
              item._status === 'pending' && styles.pendingOpacity,
            ]}>
              <Text style={[styles.bubbleText, isMine && styles.bubbleTextMine]}>
                {item.content}
              </Text>
            </View>
          )}

          {/* 时间 + 状态行 */}
          <View style={[styles.metaRow, isMine && styles.metaRowRight]}>
            <Text style={styles.time}>{formatTime(item.created_at)}</Text>
            {isMine && item._status === 'pending' && (
              <ActivityIndicator size={10} color={COLORS.labelQuaternary} style={styles.statusIcon} />
            )}
            {isMine && item._status === 'failed' && (
              <TouchableOpacity onPress={() => retrySend(item)} style={styles.retryBtn} hitSlop={8}>
                <Text style={styles.retryText}>！重试</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    )
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={0}
    >
      {/* 导航栏 */}
      <View style={styles.navbar}>
        <TouchableOpacity
          onPress={() => router.canGoBack() ? router.back() : router.replace(`/lobby/${id}`)}
          hitSlop={8}
        >
          <Text style={styles.back}>‹ 返回</Text>
        </TouchableOpacity>
        <Text style={styles.navTitle}>群聊</Text>
        <View style={{ width: 48 }} />
      </View>

      {/* 消息列表 */}
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={COLORS.primary} />
        </View>
      ) : (
        <FlatList
          ref={listRef}
          data={listData}
          keyExtractor={item => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: false })}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyText}>还没有消息，发第一条吧 👋</Text>
            </View>
          }
        />
      )}

      {/* 输入栏 */}
      <View style={styles.inputBar}>
        <TouchableOpacity style={styles.imgBtn} onPress={handleImage} disabled={sending}>
          <Text style={styles.imgIcon}>🖼</Text>
        </TouchableOpacity>
        <TextInput
          style={styles.input}
          value={text}
          onChangeText={setText}
          placeholder="发消息…"
          placeholderTextColor={COLORS.labelQuaternary}
          multiline
          maxLength={500}
          returnKeyType="send"
          onSubmitEditing={handleSend}
        />
        <TouchableOpacity
          style={[styles.sendBtn, (!text.trim() || sending) && styles.sendBtnDisabled]}
          onPress={handleSend}
          disabled={!text.trim() || sending}
        >
          {sending ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <Text style={styles.sendIcon}>↑</Text>
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  )
}

function formatTime(iso: string): string {
  const d = new Date(iso)
  const now = new Date()
  const sameDay = d.toDateString() === now.toDateString()
  if (sameDay) {
    return d.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
  }
  return (
    d.toLocaleDateString('zh-CN', { month: 'numeric', day: 'numeric' }) +
    ' ' +
    d.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },

  navbar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: SPACING.xl, paddingTop: 56, paddingBottom: SPACING.md,
    backgroundColor: COLORS.bg,
    borderBottomWidth: 1, borderBottomColor: COLORS.separatorThin,
  },
  back: { fontSize: 17, color: COLORS.info, fontWeight: '500' },
  navTitle: { fontSize: 17, fontWeight: '600', color: COLORS.label },

  listContent: { padding: SPACING.md, gap: SPACING.sm, paddingBottom: SPACING.xl },
  empty: { alignItems: 'center', paddingTop: 64 },
  emptyText: { fontSize: 15, color: COLORS.labelTertiary },

  row: { flexDirection: 'row', alignItems: 'flex-end', gap: SPACING.sm },
  rowMine: { flexDirection: 'row-reverse' },
  avatarSlot: { width: 32, alignItems: 'center' },
  bubbleGroup: { maxWidth: '72%', gap: 2 },
  senderName: { fontSize: 12, color: COLORS.labelTertiary, marginLeft: 2 },

  bubble: {
    borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  bubbleOther: {
    backgroundColor: COLORS.surface,
    borderBottomLeftRadius: 4,
  },
  bubbleMine: {
    backgroundColor: COLORS.primary,
    borderBottomRightRadius: 4,
  },
  bubbleFailed: {
    backgroundColor: '#FF3B3040',
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  pendingOpacity: { opacity: 0.55 },

  bubbleText: { fontSize: 16, color: COLORS.label, lineHeight: 22 },
  bubbleTextMine: { color: '#fff' },

  msgImage: { width: 200, height: 150, borderRadius: RADIUS.md },

  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginLeft: 4 },
  metaRowRight: { justifyContent: 'flex-end', marginLeft: 0, marginRight: 4 },
  time: { fontSize: 11, color: COLORS.labelQuaternary },
  statusIcon: { marginLeft: 2 },
  retryBtn: { marginLeft: 2 },
  retryText: { fontSize: 11, color: COLORS.primary, fontWeight: '600' },

  inputBar: {
    flexDirection: 'row', alignItems: 'flex-end', gap: SPACING.sm,
    paddingHorizontal: SPACING.md, paddingTop: SPACING.sm,
    paddingBottom: Platform.OS === 'ios' ? 34 : SPACING.md,
    backgroundColor: COLORS.bg,
    borderTopWidth: 1, borderTopColor: COLORS.separatorThin,
  },
  imgBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: COLORS.surface, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: COLORS.separatorThin,
  },
  imgIcon: { fontSize: 18 },
  input: {
    flex: 1, minHeight: 36, maxHeight: 120,
    backgroundColor: COLORS.surface, borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm,
    fontSize: 16, color: COLORS.label, lineHeight: 22,
    borderWidth: 1, borderColor: COLORS.separatorThin,
  },
  sendBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: COLORS.primary,
    alignItems: 'center', justifyContent: 'center',
  },
  sendBtnDisabled: { backgroundColor: COLORS.labelQuaternary },
  sendIcon: { fontSize: 20, color: '#fff', fontWeight: '700', lineHeight: 24 },

  dividerRow: {
    flexDirection: 'row', alignItems: 'center',
    marginVertical: SPACING.md, gap: SPACING.sm,
  },
  dividerLine: { flex: 1, height: 1, backgroundColor: COLORS.separatorThin },
  dividerLabel: { fontSize: 12, color: COLORS.labelQuaternary, fontWeight: '500' },
})
