export type Json = string | number | boolean | null | { [key: string]: Json } | Json[]

export type GameType = 'mahjong' | 'texas'
export type SkillLevel = 'beginner' | 'intermediate' | 'expert'
export type SkillRequired = 'any' | SkillLevel
export type LobbyStatus = 'open' | 'locked' | 'finished' | 'cancelled'
export type City = 'Sydney' | 'Melbourne'

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
          display_name: string
          avatar_url: string | null
          avatar_preset: string | null
          city: string
          district: string
          skill_mahjong: SkillLevel
          skill_texas: SkillLevel
          bio: string | null
          is_admin: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          display_name: string
          avatar_url?: string | null
          avatar_preset?: string | null
          city: string
          district: string
          skill_mahjong: SkillLevel
          skill_texas: SkillLevel
          bio?: string | null
          is_admin?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          email?: string
          display_name?: string
          avatar_url?: string | null
          avatar_preset?: string | null
          city?: string
          district?: string
          skill_mahjong?: SkillLevel
          skill_texas?: SkillLevel
          bio?: string | null
          is_admin?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      lobbies: {
        Row: {
          id: string
          game_type: GameType
          title: string
          city: string
          district: string
          max_players: number
          confirmed_count: number
          skill_required: SkillRequired
          status: LobbyStatus
          scheduled_at: string
          notes: string | null
          host_id: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          game_type: GameType
          title: string
          city: string
          district: string
          max_players: number
          confirmed_count: number
          skill_required: SkillRequired
          status?: LobbyStatus
          scheduled_at: string
          notes?: string | null
          host_id: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          game_type?: GameType
          title?: string
          city?: string
          district?: string
          max_players?: number
          confirmed_count?: number
          skill_required?: SkillRequired
          status?: LobbyStatus
          scheduled_at?: string
          notes?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      lobby_members: {
        Row: {
          id: string
          lobby_id: string
          user_id: string
          joined_at: string
        }
        Insert: {
          id?: string
          lobby_id: string
          user_id: string
          joined_at?: string
        }
        Update: {
          lobby_id?: string
          user_id?: string
        }
        Relationships: []
      }
      messages: {
        Row: {
          id: string
          lobby_id: string
          user_id: string
          content: string | null
          image_url: string | null
          created_at: string
        }
        Insert: {
          id?: string
          lobby_id: string
          user_id: string
          content?: string | null
          image_url?: string | null
          created_at?: string
        }
        Update: {
          content?: string | null
          image_url?: string | null
        }
        Relationships: []
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: Record<string, never>
  }
}

export type UserRow        = Database['public']['Tables']['users']['Row']
export type LobbyRow       = Database['public']['Tables']['lobbies']['Row']
export type MemberRow      = Database['public']['Tables']['lobby_members']['Row']
export type LobbyMemberRow = MemberRow
export type MessageRow     = Database['public']['Tables']['messages']['Row']

export interface LobbyWithDetails extends LobbyRow {
  host: UserRow
  members: (MemberRow & { user: UserRow })[]
  app_member_count: number   // 通过 App 加入的人数
  total_count: number        // confirmed_count + app_member_count
  spots_left: number         // max_players - total_count
}

export interface MessageWithUser extends MessageRow {
  user: UserRow
}
