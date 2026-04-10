import * as React from 'react'
import { View, Text, TextInput, type TextInputProps } from 'react-native'
import { cn } from '@/lib/utils'

interface InputProps extends TextInputProps {
  label?: string
  hint?: string
  error?: string
}

export function Input({ label, hint, error, className, style, ...props }: InputProps) {
  return (
    <View className="gap-1">
      {label && (
        <Text className="text-sm font-medium text-muted-foreground">{label}</Text>
      )}
      <TextInput
        className={cn(
          'h-12 rounded-xl border border-input bg-background px-4 text-base text-foreground',
          'placeholder:text-muted-foreground',
          error && 'border-destructive',
          className as string
        )}
        style={style}
        placeholderTextColor="#8E8E93"
        {...props}
      />
      {error && (
        <Text className="text-xs text-destructive">{error}</Text>
      )}
      {hint && !error && (
        <Text className="text-xs text-muted-foreground">{hint}</Text>
      )}
    </View>
  )
}
