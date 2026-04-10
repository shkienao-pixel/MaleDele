import { supabase } from '@/lib/supabase'
import type {
  LobbyRow, LobbyWithDetails, GameType, LobbyStatus, SkillRequired,
} from '@/lib/database.types'

const LOBBY_WITH_DETAILS = `
  *,
  host:users!host_id(*),
  members:lobby_members(*, user:users(*))
` as const

function enrichLobby(raw: any): LobbyWithDetails {
  const appCount = raw.members?.length ?? 0
  return {
    ...raw,
    app_member_count: appCount,
    total_count: raw.confirmed_count + appCount,
    spots_left: raw.max_players - raw.confirmed_count - appCount,
  }
}

export const lobbyService = {
  // ─── 查询 ──────────────────────────────────────────────
  async list(params: {
    city?: string
    gameType?: GameType
    myUserId?: string        // 传入时只返回我的局
  }): Promise<LobbyWithDetails[]> {
    let q = supabase
      .from('lobbies')
      .select(LOBBY_WITH_DETAILS)
      .in('status', ['open', 'locked'])
      .gte('scheduled_at', new Date().toISOString())  // 隐藏已过期
      .order('scheduled_at', { ascending: true })

    if (params.city)     q = q.eq('city', params.city)
    if (params.gameType) q = q.eq('game_type', params.gameType)
    if (params.myUserId) {
      // 我发起的 + 我加入的
      q = q.or(`host_id.eq.${params.myUserId},members.user_id.eq.${params.myUserId}`)
    }

    const { data, error } = await q
    if (error) throw error
    return (data ?? []).map(enrichLobby)
  },

  async getById(id: string): Promise<LobbyWithDetails> {
    const { data, error } = await supabase
      .from('lobbies')
      .select(LOBBY_WITH_DETAILS)
      .eq('id', id)
      .single()
    if (error) throw error
    return enrichLobby(data)
  },

  // ─── 创建 ──────────────────────────────────────────────
  async create(lobby: {
    game_type: GameType
    title: string
    city: string
    district: string
    max_players: number
    confirmed_count: number
    skill_required: SkillRequired
    scheduled_at: string
    notes?: string
    host_id: string
  }): Promise<LobbyRow> {
    const { data, error } = await supabase
      .from('lobbies')
      .insert(lobby)
      .select()
      .single()
    if (error) throw error
    return data
  },

  // ─── 编辑局信息 ────────────────────────────────────────
  async update(id: string, updates: {
    title?: string
    scheduled_at?: string
    notes?: string
    skill_required?: SkillRequired
    max_players?: number
  }): Promise<void> {
    const { error } = await supabase
      .from('lobbies')
      .update(updates)
      .eq('id', id)
    if (error) throw error
  },

  // ─── 更新 ──────────────────────────────────────────────
  async updateStatus(id: string, status: LobbyStatus): Promise<void> {
    const { error } = await supabase
      .from('lobbies')
      .update({ status })
      .eq('id', id)
    if (error) throw error
  },

  async updateConfirmedCount(id: string, confirmedCount: number): Promise<void> {
    const { error } = await supabase
      .from('lobbies')
      .update({ confirmed_count: confirmedCount })
      .eq('id', id)
    if (error) throw error
  },

  // ─── 加入 / 退出 ───────────────────────────────────────
  async join(lobbyId: string, userId: string): Promise<void> {
    const { error } = await supabase
      .from('lobby_members')
      .insert({ lobby_id: lobbyId, user_id: userId })
    if (error) throw error
  },

  async leave(lobbyId: string, userId: string): Promise<void> {
    const { error } = await supabase
      .from('lobby_members')
      .delete()
      .eq('lobby_id', lobbyId)
      .eq('user_id', userId)
    if (error) throw error
  },

  // ─── 踢人（主人权限）──────────────────────────────────
  async kickMember(lobbyId: string, targetUserId: string): Promise<void> {
    const { error } = await supabase
      .from('lobby_members')
      .delete()
      .eq('lobby_id', lobbyId)
      .eq('user_id', targetUserId)
    if (error) throw error
  },

  // ─── 检查是否是成员 ────────────────────────────────────
  async isMember(lobbyId: string, userId: string): Promise<boolean> {
    const { data } = await supabase
      .from('lobby_members')
      .select('id')
      .eq('lobby_id', lobbyId)
      .eq('user_id', userId)
      .single()
    return !!data
  },

  // ─── 我发起的局数量（限制 3 个）──────────────────────
  async countActiveHosted(hostId: string): Promise<number> {
    const { count } = await supabase
      .from('lobbies')
      .select('*', { count: 'exact', head: true })
      .eq('host_id', hostId)
      .in('status', ['open', 'locked'])
    return count ?? 0
  },
}
