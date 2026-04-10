import { Image, StyleSheet, type ImageSourcePropType, type ImageStyle, type StyleProp } from 'react-native'

const ICONS = {
  add: require('../assets/png-icons/add.png'),
  'add-circle-outline': require('../assets/png-icons/add-circle-outline.png'),
  bookmark: require('../assets/png-icons/bookmark.png'),
  'bookmark-outline': require('../assets/png-icons/bookmark.png'),
  chatbubbles: require('../assets/png-icons/chatbubbles.png'),
  'chatbubbles-outline': require('../assets/png-icons/chatbubbles.png'),
  'checkmark-circle': require('../assets/png-icons/checkmark-circle.png'),
  'chevron-forward': require('../assets/png-icons/chevron-forward.png'),
  compass: require('../assets/png-icons/compass.png'),
  'compass-outline': require('../assets/png-icons/compass.png'),
  create: require('../assets/png-icons/create.png'),
  'create-outline': require('../assets/png-icons/create.png'),
  dice: require('../assets/png-icons/dice.png'),
  'dice-outline': require('../assets/png-icons/dice.png'),
  location: require('../assets/png-icons/location.png'),
  'location-outline': require('../assets/png-icons/location.png'),
  'lock-closed': require('../assets/png-icons/lock-closed.png'),
  'log-out-outline': require('../assets/png-icons/log-out.png'),
  'mail-outline': require('../assets/png-icons/mail.png'),
  people: require('../assets/png-icons/people.png'),
  'people-outline': require('../assets/png-icons/people.png'),
  person: require('../assets/png-icons/person.png'),
  'person-outline': require('../assets/png-icons/person.png'),
  search: require('../assets/png-icons/search.png'),
  'search-outline': require('../assets/png-icons/search-outline.png'),
  shield: require('../assets/png-icons/shield.png'),
  'shield-outline': require('../assets/png-icons/shield.png'),
  'shield-checkmark-outline': require('../assets/png-icons/shield-checkmark.png'),
  'stats-chart': require('../assets/png-icons/stats-chart.png'),
  'stats-chart-outline': require('../assets/png-icons/stats-chart.png'),
  'time-outline': require('../assets/png-icons/time.png'),
  'trash-outline': require('../assets/png-icons/trash.png'),
} as const satisfies Record<string, ImageSourcePropType>

export type AppIconName = keyof typeof ICONS

type Props = {
  name: AppIconName
  size?: number
  color?: string
  style?: StyleProp<ImageStyle>
}

export function AppIcon({ name, size = 20, color, style }: Props) {
  return (
    <Image
      source={ICONS[name]}
      resizeMode="contain"
      style={[styles.base, { width: size, height: size }, color ? { tintColor: color } : null, style]}
    />
  )
}

const styles = StyleSheet.create({
  base: {
    flexShrink: 0,
  },
})
