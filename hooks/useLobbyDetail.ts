import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import { lobbyService } from '@/services/lobby.service'
import { MOCK_LOBBIES } from '@/lib/mockLobbies'
import type { LobbyWithDetails } from '@/lib/database.types'

export function useLobbyDetail(lobbyId: string) {
  const [lobby, setLobby] = useState<LobbyWithDetails | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetch = useCallback(async () => {
    // 所有 mock-* ID 都从本地 mock 数据里取
    if (lobbyId.startsWith('mock-')) {
      const mock = MOCK_LOBBIES.find(l => l.id === lobbyId) ?? MOCK_LOBBIES[0]
      setLobby(mock)
      setLoading(false)
      return
    }
    try {
      const data = await lobbyService.getById(lobbyId)
      setLobby(data)
      setError(null)
    } catch (e: any) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [lobbyId])

  useEffect(() => {
    fetch()
    if (lobbyId.startsWith('mock-')) return
    const channel = supabase
      .channel(`lobby-${lobbyId}`)
      .on('postgres_changes', {
        event: '*', schema: 'public', table: 'lobbies',
        filter: `id=eq.${lobbyId}`,
      }, fetch)
      .on('postgres_changes', {
        event: '*', schema: 'public', table: 'lobby_members',
        filter: `lobby_id=eq.${lobbyId}`,
      }, fetch)
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [fetch, lobbyId])

  return { lobby, loading, error, refresh: fetch }
}
