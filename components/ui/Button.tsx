import { TouchableOpacity, Text, ActivityIndicator, StyleSheet, type ViewStyle } from 'react-native'
import { COLORS, RADIUS, SPACING } from '@/constants'

interface Props {
  label: string
  onPress: () => void
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  loading?: boolean
  disabled?: boolean
  style?: ViewStyle
}

export function Button({ label, onPress, variant = 'primary', size = 'md', loading, disabled, style }: Props) {
  const isDisabled = disabled || loading
  return (
    <TouchableOpacity
      style={[styles.base, styles[variant], styles[`size_${size}`], isDisabled && styles.disabled, style]}
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={0.75}
    >
      {loading
        ? <ActivityIndicator color={variant === 'primary' ? '#fff' : COLORS.primary} size="small" />
        : <Text style={[styles.label, styles[`label_${variant}`], styles[`labelSize_${size}`]]}>{label}</Text>
      }
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  base: { alignItems: 'center', justifyContent: 'center', borderRadius: RADIUS.lg },
  primary:   { backgroundColor: COLORS.primary },
  secondary: { backgroundColor: COLORS.surfaceRaised, borderWidth: 1, borderColor: COLORS.separator },
  ghost:     { backgroundColor: 'transparent' },
  danger:    { backgroundColor: '#FF3B3015' },
  size_sm: { paddingVertical: SPACING.sm,  paddingHorizontal: SPACING.lg, borderRadius: RADIUS.md },
  size_md: { paddingVertical: 13,          paddingHorizontal: SPACING.xl },
  size_lg: { paddingVertical: 16,          paddingHorizontal: SPACING.xxl },
  disabled: { opacity: 0.45 },
  label:          { fontWeight: '600' },
  label_primary:  { color: '#fff' },
  label_secondary:{ color: COLORS.label },
  label_ghost:    { color: COLORS.primary },
  label_danger:   { color: COLORS.primary },
  labelSize_sm: { fontSize: 14 },
  labelSize_md: { fontSize: 16 },
  labelSize_lg: { fontSize: 17 },
})
