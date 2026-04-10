import type { UserRow, LobbyWithDetails } from './database.types'

export const MOCK_USER: UserRow = {
  id: 'dev-test-user-001',
  email: 'test@maledele.app',
  display_name: '测试用户',
  avatar_url: null,
  avatar_preset: '🀄',
  city: 'Sydney',
  district: 'Chatswood',
  skill_mahjong: 'intermediate',
  skill_texas: 'beginner',
  bio: null,
  is_admin: false,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
}

export const MOCK_LOBBY_ID = 'mock-lobby-001'

export const MOCK_LOBBY: LobbyWithDetails = {
  id: MOCK_LOBBY_ID,
  host_id: MOCK_USER.id,
  game_type: 'mahjong',
  title: 'Sydney 麻将局，欢迎新手',
  city: 'Sydney',
  district: 'Chatswood',
  max_players: 4,
  confirmed_count: 1,
  skill_required: 'any',
  status: 'open',
  scheduled_at: new Date(Date.now() + 3_600_000).toISOString(),
  notes: '这是开发测试用的 mock 局',
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
  host: MOCK_USER,
  members: [],
  app_member_count: 0,
  total_count: 1,
  spots_left: 3,
}
