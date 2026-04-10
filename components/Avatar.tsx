import { View, Text, Image, StyleSheet } from 'react-native'
import { COLORS, RADIUS } from '@/constants'
import type { UserRow } from '@/lib/database.types'

interface Props {
  user: Pick<UserRow, 'avatar_url' | 'avatar_preset' | 'display_name'>
  size?: number
}

export function Avatar({ user, size = 40 }: Props) {
  if (user.avatar_url) {
    return (
      <Image
        source={{ uri: user.avatar_url }}
        style={{ width: size, height: size, borderRadius: size / 2 }}
      />
    )
  }
  return (
    <View style={[styles.preset, { width: size, height: size, borderRadius: size / 2 }]}>
      <Text style={{ fontSize: size * 0.5 }}>
        {user.avatar_preset ?? user.display_name[0].toUpperCase()}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  preset: {
    backgroundColor: COLORS.surfaceRaised,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.separatorThin,
  },
})
