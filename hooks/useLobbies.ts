import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import { lobbyService } from '@/services/lobby.service'
import { MOCK_LOBBIES } from '@/lib/mockLobbies'
import type { LobbyWithDetails, GameType } from '@/lib/database.types'

interface Filters {
  city?: string
  gameType?: GameType
  myUserId?: string
  isMock?: boolean
}

export function useLobbies(filters: Filters) {
  const [lobbies, setLobbies] = useState<LobbyWithDetails[]>([])
  const [loading, setLoading] = useState(true)

  const fetch = useCallback(async () => {
    if (filters.isMock) {
      let data = MOCK_LOBBIES
      if (filters.city) data = data.filter(l => l.city === filters.city)
      if (filters.gameType) data = data.filter(l => l.game_type === filters.gameType)
      if (filters.myUserId) data = data.filter(l =>
        l.host_id === filters.myUserId || l.members.some(m => m.user_id === filters.myUserId)
      )
      setLobbies(data)
      setLoading(false)
      return
    }
    try {
      const data = await lobbyService.list(filters)
      setLobbies(data)
    } catch {}
    finally { setLoading(false) }
  }, [filters.city, filters.gameType, filters.myUserId, filters.isMock]) // eslint-disable-line

  useEffect(() => {
    fetch()
    if (filters.isMock) return
    const channel = supabase
      .channel('lobbies-list')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'lobbies' }, fetch)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'lobby_members' }, fetch)
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [fetch, filters.isMock])

  return { lobbies, loading, refresh: fetch }
}
