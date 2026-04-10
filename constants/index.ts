import type { GameType, SkillLevel, SkillRequired } from '@/lib/database.types'

// ─── 颜色（Apple Human Interface Guidelines 风格）──────────
export const COLORS = {
  // 系统背景
  bg:           '#F2F2F7',
  bgSecondary:  '#FFFFFF',
  // 表面
  surface:      '#FFFFFF',
  surfaceRaised:'#F2F2F7',
  // 文字
  label:        '#000000',
  labelSecondary:'#3C3C43',
  labelTertiary: '#8E8E93',
  labelQuaternary:'#C7C7CC',
  // 品牌色
  primary:      '#FF3B30',   // iOS 红
  primaryLight: '#FF3B3015',
  // 语义色
  success:      '#34C759',
  warning:      '#FF9500',
  info:         '#007AFF',
  // 分隔线
  separator:    '#C6C6C8',
  separatorThin:'#E5E5EA',
  // 游戏色
  mahjong:      '#FF3B30',
  texas:        '#007AFF',
} as const

// ─── 间距 ──────────────────────────────────────────────────
export const SPACING = {
  xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, xxxl: 32,
} as const

export const RADIUS = {
  sm: 8, md: 12, lg: 16, xl: 20, full: 9999,
} as const

// ─── 游戏配置 ──────────────────────────────────────────────
export const GAME_CONFIG: Record<GameType, {
  label: string
  emoji: string
  color: string
  defaultMax: number
  minPlayers: number
  maxPlayers: number
  description: string
}> = {
  mahjong: {
    label: '麻将',
    emoji: '🀄',
    color: '#FF3B30',
    defaultMax: 4,
    minPlayers: 4,
    maxPlayers: 4,
    description: '四川麻将（血战）',
  },
  texas: {
    label: '德州扑克',
    emoji: '♠️',
    color: '#007AFF',
    defaultMax: 8,
    minPlayers: 4,
    maxPlayers: 9,
    description: 'No-Limit Texas Hold\'em',
  },
}

// ─── 技能档 ────────────────────────────────────────────────
export const SKILL_CONFIG: Record<SkillLevel, {
  label: string
  emoji: string
  color: string
  bg: string
}> = {
  beginner:     { label: '新手',  emoji: '🌱', color: '#34C759', bg: '#34C75915' },
  intermediate: { label: '中级',  emoji: '⚡', color: '#FF9500', bg: '#FF950015' },
  expert:       { label: '高手',  emoji: '🔥', color: '#FF3B30', bg: '#FF3B3015' },
}

export const SKILL_REQUIRED_CONFIG: Record<SkillRequired, { label: string }> = {
  any:          { label: '不限' },
  beginner:     { label: '新手' },
  intermediate: { label: '中级' },
  expert:       { label: '高手' },
}

// ─── 城市 & 区域 ───────────────────────────────────────────
export const CITIES = ['Sydney', 'Melbourne'] as const
export type City = typeof CITIES[number]

export const DISTRICTS: Record<City, string[]> = {
  Sydney: [
    'CBD', 'Chatswood', 'Parramatta', 'Hurstville',
    'Burwood', 'Cabramatta', 'Eastwood', 'Rhodes',
    'Strathfield', 'Hornsby', 'Other',
  ],
  Melbourne: [
    'CBD', 'Box Hill', 'Clayton', 'Doncaster',
    'Springvale', 'Glen Waverley', 'Footscray',
    'Richmond', 'Chadstone', 'Sunshine', 'Other',
  ],
}

// ─── 预设头像 ──────────────────────────────────────────────
export const PRESET_AVATARS = [
  '🀄','♠️','🎲','🃏','🎯','🐉','🦊','🐼',
  '🌸','⚡','🔥','🌊','🎭','🦁','🐯','🦅',
]
