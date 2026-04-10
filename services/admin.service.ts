import { supabase } from '@/lib/supabase'
import type { UserRow, LobbyRow } from '@/lib/database.types'

export type AdminUserRow = Pick<UserRow,
  'id' | 'email' | 'display_name' | 'city' | 'district' |
  'skill_mahjong' | 'skill_texas' | 'is_admin' | 'created_at'
>

export type AdminLobbyRow = LobbyRow & {
  host_name: string
  host_email: string
}

export const adminService = {
  async getStats(): Promise<{ users: number; lobbies: number; activeLobbies: number }> {
    const [{ count: users }, { count: lobbies }, { count: activeLobbies }] = await Promise.all([
      supabase.from('users').select('*', { count: 'exact', head: true }),
      supabase.from('lobbies').select('*', { count: 'exact', head: true }),
      supabase.from('lobbies').select('*', { count: 'exact', head: true }).in('status', ['open', 'locked']),
    ])
    return { users: users ?? 0, lobbies: lobbies ?? 0, activeLobbies: activeLobbies ?? 0 }
  },

  async listUsers(search?: string): Promise<AdminUserRow[]> {
    let q = supabase
      .from('users')
      .select('id, email, display_name, city, district, skill_mahjong, skill_texas, is_admin, created_at')
      .order('created_at', { ascending: false })
      .limit(100)

    if (search) q = q.ilike('display_name', `%${search}%`)
    const { data, error } = await q
    if (error) throw error
    return data ?? []
  },

  async listLobbies(status?: string): Promise<AdminLobbyRow[]> {
    let q = supabase
      .from('lobbies')
      .select('*, host:users!host_id(display_name, email)')
      .order('created_at', { ascending: false })
      .limit(100)

    if (status && status !== 'all') q = q.eq('status', status as any)
    const { data, error } = await q
    if (error) throw error
    return (data ?? []).map((l: any) => ({
      ...l,
      host_name: l.host?.display_name ?? '—',
      host_email: l.host?.email ?? '—',
    }))
  },

  async setAdmin(userId: string, isAdmin: boolean): Promise<void> {
    const { error } = await supabase
      .from('users')
      .update({ is_admin: isAdmin })
      .eq('id', userId)
    if (error) throw error
  },

  async deleteLobby(lobbyId: string): Promise<void> {
    const { error } = await supabase
      .from('lobbies')
      .update({ status: 'cancelled' })
      .eq('id', lobbyId)
    if (error) throw error
  },
}
