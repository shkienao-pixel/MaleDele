import { View, Text, TouchableOpacity } from 'react-native'
import { GAME_CONFIG, SKILL_REQUIRED_CONFIG } from '@/constants'
import { AppIcon } from './AppIcon'
import { Card } from '@/components/ui/card'
import type { LobbyWithDetails } from '@/lib/database.types'

interface Props {
  lobby: LobbyWithDetails
  onPress: () => void
}

function PlayerDots({ total, filled, confirmed }: { total: number; filled: number; confirmed: number }) {
  return (
    <View className="flex-row items-center gap-1">
      {Array.from({ length: total }).map((_, i) => {
        const isConfirmed = i < confirmed
        const isApplied = i >= confirmed && i < filled
        return (
          <View
            key={i}
            className="w-2.5 h-2.5 rounded-full border"
            style={{
              backgroundColor: isConfirmed ? '#C7C7CC' : isApplied ? '#FF3B30' : '#E5E5EA',
              borderColor:     isConfirmed ? '#C7C7CC' : isApplied ? '#FF3B30' : '#C6C6C8',
            }}
          />
        )
      })}
    </View>
  )
}

export function LobbyCard({ lobby, onPress }: Props) {
  const game = GAME_CONFIG[lobby.game_type]
  const isLocked = lobby.status === 'locked'
  const isFull = lobby.spots_left === 0

  const scheduledDate = new Date(lobby.scheduled_at)
  const dateStr = scheduledDate.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric', weekday: 'short' })
  const timeStr = scheduledDate.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7} className="mx-4 my-1.5">
      <Card className="p-4 gap-2 border-0" style={{ shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.07, shadowRadius: 10, elevation: 3 }}>

        {/* 顶部：游戏标签 + 状态 */}
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center gap-1 px-2 py-1 rounded-full" style={{ backgroundColor: game.color + '20' }}>
            <Text style={{ fontSize: 13 }}>{game.emoji}</Text>
            <Text className="text-xs font-bold" style={{ color: game.color }}>{game.label}</Text>
          </View>
          <View className="flex-row items-center gap-2">
            {lobby.skill_required !== 'any' && (
              <Text className="text-xs text-muted-foreground font-medium">
                {SKILL_REQUIRED_CONFIG[lobby.skill_required].label}
              </Text>
            )}
            {isLocked ? (
              <View className="flex-row items-center gap-1 bg-secondary px-1.5 py-0.5 rounded-full">
                <AppIcon name="lock-closed" size={10} color="#8E8E93" />
                <Text className="text-xs text-muted-foreground font-medium">锁局</Text>
              </View>
            ) : (
              <View
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: isFull ? '#C7C7CC' : '#34C759' }}
              />
            )}
          </View>
        </View>

        {/* 标题 */}
        <Text className="text-base font-semibold text-foreground" numberOfLines={1}>{lobby.title}</Text>

        {/* 元信息行 */}
        <View className="gap-1">
          <View className="flex-row items-center gap-1">
            <AppIcon name="location-outline" size={13} color="#8E8E93" />
            <Text className="text-sm text-muted-foreground">{lobby.district} · {lobby.city}</Text>
          </View>
          <View className="flex-row items-center gap-1">
            <AppIcon name="time-outline" size={13} color="#8E8E93" />
            <Text className="text-sm text-muted-foreground">{dateStr} {timeStr}</Text>
          </View>
        </View>

        {/* 人数进度 */}
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center gap-1.5">
            <AppIcon name="people-outline" size={13} color="#8E8E93" />
            <PlayerDots
              total={lobby.max_players}
              filled={lobby.total_count}
              confirmed={lobby.confirmed_count}
            />
          </View>
          <Text
            className="text-sm font-semibold"
            style={{ color: isFull ? '#8E8E93' : '#34C759' }}
          >
            {isFull ? '已满' : `还差 ${lobby.spots_left} 人`}
          </Text>
        </View>

        {lobby.notes ? (
          <Text className="text-sm text-muted-foreground italic" numberOfLines={1}>{lobby.notes}</Text>
        ) : null}
      </Card>
    </TouchableOpacity>
  )
}
