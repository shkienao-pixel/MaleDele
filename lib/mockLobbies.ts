import type { LobbyWithDetails, UserRow, GameType, SkillRequired } from './database.types'
import { MOCK_USER } from './mockUser'

const now = new Date()
const inHours = (h: number) => new Date(now.getTime() + h * 3600_000).toISOString()

export const MOCK_LOBBIES: LobbyWithDetails[] = [
  {
    id: 'mock-1',
    game_type: 'mahjong',
    title: 'Chatswood 血战到底，新手友好',
    city: 'Sydney',
    district: 'Chatswood',
    max_players: 4,
    confirmed_count: 2,
    skill_required: 'any',
    status: 'open',
    scheduled_at: inHours(3),
    notes: '在我家打，有空调有零食',
    host_id: MOCK_USER.id,   // 测试用户是发起人，可以直接进群聊
    created_at: now.toISOString(),
    updated_at: now.toISOString(),
    host: MOCK_USER,
    members: [],
    app_member_count: 1,
    total_count: 3,
    spots_left: 1,
  },
  {
    id: 'mock-2',
    game_type: 'texas',
    title: 'Box Hill 德州 8 人局，中级以上',
    city: 'Melbourne',
    district: 'Box Hill',
    max_players: 8,
    confirmed_count: 3,
    skill_required: 'intermediate',
    status: 'open',
    scheduled_at: inHours(5),
    notes: null,
    host_id: 'host-002',
    created_at: now.toISOString(),
    updated_at: now.toISOString(),
    host: { ...MOCK_USER, id: 'host-002', display_name: '小李', avatar_preset: '♠️' },
    members: [],
    app_member_count: 2,
    total_count: 5,
    spots_left: 3,
  },
  {
    id: 'mock-3',
    game_type: 'mahjong',
    title: 'CBD 四人麻将，高手局',
    city: 'Sydney',
    district: 'CBD',
    max_players: 4,
    confirmed_count: 1,
    skill_required: 'expert',
    status: 'locked',
    scheduled_at: inHours(1),
    notes: '高手才能进，不接受带打',
    host_id: 'host-003',
    created_at: now.toISOString(),
    updated_at: now.toISOString(),
    host: { ...MOCK_USER, id: 'host-003', display_name: '赌神', avatar_preset: '🔥' },
    members: [],
    app_member_count: 3,
    total_count: 4,
    spots_left: 0,
  },
  {
    id: 'mock-4',
    game_type: 'texas',
    title: 'Parramatta 周末德州，带桌子',
    city: 'Sydney',
    district: 'Parramatta',
    max_players: 6,
    confirmed_count: 2,
    skill_required: 'beginner',
    status: 'open',
    scheduled_at: inHours(24),
    notes: '买入 $20，有零食',
    host_id: 'host-004',
    created_at: now.toISOString(),
    updated_at: now.toISOString(),
    host: { ...MOCK_USER, id: 'host-004', display_name: '阿强', avatar_preset: '🎲' },
    members: [],
    app_member_count: 1,
    total_count: 3,
    spots_left: 3,
  },
]

// 运行时更新 mock 局（锁局 / 结束局 / 加入 / 退出）
export function updateMockLobby(id: string, patch: Partial<LobbyWithDetails>) {
  const lobby = MOCK_LOBBIES.find(l => l.id === id)
  if (lobby) Object.assign(lobby, patch)
}

export function mockJoinLobby(lobbyId: string, user: UserRow) {
  const lobby = MOCK_LOBBIES.find(l => l.id === lobbyId)
  if (!lobby) return
  if (lobby.members.some(m => m.user_id === user.id)) return
  lobby.members = [...lobby.members, { id: `mock-member-${Date.now()}`, lobby_id: lobbyId, user_id: user.id, joined_at: new Date().toISOString(), user }]
  lobby.app_member_count = lobby.members.length
  lobby.total_count = lobby.confirmed_count + lobby.app_member_count
  lobby.spots_left = lobby.max_players - lobby.total_count
}

export function mockLeaveLobby(lobbyId: string, userId: string) {
  const lobby = MOCK_LOBBIES.find(l => l.id === lobbyId)
  if (!lobby) return
  lobby.members = lobby.members.filter(m => m.user_id !== userId)
  lobby.app_member_count = lobby.members.length
  lobby.total_count = lobby.confirmed_count + lobby.app_member_count
  lobby.spots_left = lobby.max_players - lobby.total_count
}

// 运行时动态添加（发起局 mock 模式使用）
export function addMockLobby(params: {
  game_type: GameType
  title: string
  city: string
  district: string
  max_players: number
  confirmed_count: number
  skill_required: SkillRequired
  scheduled_at: string
  notes: string | null
  host: UserRow
}): LobbyWithDetails {
  const id = `mock-new-${Date.now()}`
  const appCount = 0
  const lobby: LobbyWithDetails = {
    id,
    game_type: params.game_type,
    title: params.title,
    city: params.city,
    district: params.district,
    max_players: params.max_players,
    confirmed_count: params.confirmed_count,
    skill_required: params.skill_required,
    status: 'open',
    scheduled_at: params.scheduled_at,
    notes: params.notes,
    host_id: params.host.id,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    host: params.host,
    members: [],
    app_member_count: appCount,
    total_count: params.confirmed_count + appCount,
    spots_left: params.max_players - params.confirmed_count - appCount,
  }
  MOCK_LOBBIES.unshift(lobby)   // 插入列表最前面
  return lobby
}
