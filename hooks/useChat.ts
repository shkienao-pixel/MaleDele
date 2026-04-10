import { useState, useEffect, useCallback } from 'react'
import { chatService } from '@/services/chat.service'
import { MOCK_USER } from '@/lib/mockUser'
import type { MessageWithUser, UserRow } from '@/lib/database.types'

// ─── 消息状态类型 ─────────────────────────────────────────
export type MessageStatus = 'sent' | 'pending' | 'failed'

export interface ChatMessage extends MessageWithUser {
  _status: MessageStatus
  _tempId?: string   // 仅 pending/failed 消息有此字段
}

// ─── Mock 工具 ────────────────────────────────────────────
function makeMockMsg(user: UserRow, content: string, imageUrl?: string): ChatMessage {
  return {
    id: `mock-msg-${Date.now()}-${Math.random()}`,
    lobby_id: 'mock',
    user_id: user.id,
    content: content || null,
    image_url: imageUrl ?? null,
    created_at: new Date().toISOString(),
    user,
    _status: 'sent',
  }
}

// ─── 主 Hook ──────────────────────────────────────────────
export function useChat(lobbyId: string, currentUser: UserRow | null) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [loading, setLoading] = useState(true)
  const isMock = lobbyId?.startsWith('mock-') ?? false

  // 初始加载 + Realtime 订阅
  useEffect(() => {
    if (!lobbyId) return
    if (isMock) {
      setLoading(false)
      return
    }

    setLoading(true)
    chatService.getMessages(lobbyId).then(data => {
      setMessages(data.map(m => ({ ...m, _status: 'sent' as MessageStatus })))
      setLoading(false)
    })

    const channel = chatService.subscribeToMessages(lobbyId, msg => {
      setMessages(prev => {
        // 已存在（乐观更新已替换）则跳过
        if (prev.some(m => m.id === msg.id)) return prev
        return [...prev, { ...msg, _status: 'sent' }]
      })
    })

    return () => { channel.unsubscribe() }
  }, [lobbyId, isMock])

  // ─── 发文字（乐观更新）────────────────────────────────
  const sendText = useCallback(async (content: string) => {
    if (!currentUser) return

    if (isMock) {
      setMessages(prev => [...prev, makeMockMsg(currentUser, content)])
      return
    }

    const tempId = `temp-${Date.now()}-${Math.random()}`
    const pendingMsg: ChatMessage = {
      id: tempId,
      lobby_id: lobbyId,
      user_id: currentUser.id,
      content,
      image_url: null,
      created_at: new Date().toISOString(),
      user: currentUser,
      _status: 'pending',
      _tempId: tempId,
    }

    // 立即插入本地临时消息
    setMessages(prev => [...prev, pendingMsg])

    try {
      const realMsg = await chatService.sendText(lobbyId, currentUser.id, content)
      // 替换临时消息；若 Realtime 先到则只删临时消息
      setMessages(prev => {
        const alreadyIn = prev.some(m => m.id === realMsg.id)
        if (alreadyIn) return prev.filter(m => m.id !== tempId)
        return prev.map(m => m.id === tempId ? { ...realMsg, _status: 'sent' } : m)
      })
    } catch {
      // 标记失败，保留内容供重试
      setMessages(prev =>
        prev.map(m => m.id === tempId ? { ...m, _status: 'failed' } : m)
      )
    }
  }, [lobbyId, isMock, currentUser])

  // ─── 重试失败消息 ─────────────────────────────────────
  const retrySend = useCallback(async (failedMsg: ChatMessage) => {
    if (!currentUser || !failedMsg._tempId) return

    const tempId = failedMsg._tempId
    setMessages(prev =>
      prev.map(m => m.id === tempId ? { ...m, _status: 'pending' } : m)
    )

    try {
      const realMsg = await chatService.sendText(lobbyId, currentUser.id, failedMsg.content!)
      setMessages(prev => {
        const alreadyIn = prev.some(m => m.id === realMsg.id)
        if (alreadyIn) return prev.filter(m => m.id !== tempId)
        return prev.map(m => m.id === tempId ? { ...realMsg, _status: 'sent' } : m)
      })
    } catch {
      setMessages(prev =>
        prev.map(m => m.id === tempId ? { ...m, _status: 'failed' } : m)
      )
    }
  }, [lobbyId, currentUser])

  // ─── 发图片（本地预览 → 上传 → Realtime 替换）────────
  const sendImage = useCallback(async (uri: string) => {
    if (!currentUser) return

    if (isMock) {
      setMessages(prev => [...prev, makeMockMsg(currentUser, '', uri)])
      return
    }

    const tempId = `temp-img-${Date.now()}-${Math.random()}`
    const pendingMsg: ChatMessage = {
      id: tempId,
      lobby_id: lobbyId,
      user_id: currentUser.id,
      content: null,
      image_url: uri,   // 本地 URI，用于即时预览
      created_at: new Date().toISOString(),
      user: currentUser,
      _status: 'pending',
      _tempId: tempId,
    }

    setMessages(prev => [...prev, pendingMsg])

    try {
      await chatService.uploadImage(lobbyId, currentUser.id, uri)
      // 上传成功后移除临时消息，等 Realtime 推来带 CDN URL 的真实消息
      setMessages(prev => prev.filter(m => m.id !== tempId))
    } catch {
      setMessages(prev =>
        prev.map(m => m.id === tempId ? { ...m, _status: 'failed' } : m)
      )
    }
  }, [lobbyId, isMock, currentUser])

  return { messages, loading, sendText, sendImage, retrySend }
}
