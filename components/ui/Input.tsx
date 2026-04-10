import { View, Text, TextInput, StyleSheet, type TextInputProps } from 'react-native'
import { COLORS, RADIUS, SPACING } from '@/constants'

interface Props extends TextInputProps {
  label?: string
  hint?: string
  error?: string
}

export function Input({ label, hint, error, style, ...props }: Props) {
  return (
    <View style={styles.wrapper}>
      {label && <Text style={styles.label}>{label}</Text>}
      <TextInput
        style={[styles.input, error && styles.inputError, style]}
        placeholderTextColor={COLORS.labelTertiary}
        {...props}
      />
      {error && <Text style={styles.error}>{error}</Text>}
      {hint && !error && <Text style={styles.hint}>{hint}</Text>}
    </View>
  )
}

const styles = StyleSheet.create({
  wrapper:    { gap: SPACING.xs },
  label:      { fontSize: 13, fontWeight: '500', color: COLORS.labelSecondary },
  input: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    fontSize: 16,
    color: COLORS.label,
    borderWidth: 1,
    borderColor: COLORS.separatorThin,
  },
  inputError: { borderColor: COLORS.primary },
  error:      { fontSize: 12, color: COLORS.primary },
  hint:       { fontSize: 12, color: COLORS.labelTertiary },
})
