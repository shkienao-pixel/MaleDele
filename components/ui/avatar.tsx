import * as React from 'react'
import { View, Text, Image } from 'react-native'
import { cn } from '@/lib/utils'

interface AvatarProps extends React.ComponentPropsWithoutRef<typeof View> {
  size?: number
}

const Avatar = React.forwardRef<React.ElementRef<typeof View>, AvatarProps>(
  ({ size = 40, className, ...props }, ref) => (
    <View
      ref={ref}
      className={cn('overflow-hidden rounded-full bg-muted items-center justify-center border border-border', className)}
      style={{ width: size, height: size, borderRadius: size / 2 }}
      {...props}
    />
  )
)
Avatar.displayName = 'Avatar'

interface AvatarImageProps {
  uri: string
  size: number
}

function AvatarImage({ uri, size }: AvatarImageProps) {
  return (
    <Image
      source={{ uri }}
      style={{ width: size, height: size, borderRadius: size / 2 }}
      resizeMode="cover"
    />
  )
}

interface AvatarFallbackProps extends React.ComponentPropsWithoutRef<typeof View> {
  size: number
  label: string
}

function AvatarFallback({ size, label, className, ...props }: AvatarFallbackProps) {
  return (
    <View
      className={cn('items-center justify-center bg-muted', className)}
      style={{ width: size, height: size }}
      {...props}
    >
      <Text style={{ fontSize: size * 0.45 }}>{label}</Text>
    </View>
  )
}

export { Avatar, AvatarImage, AvatarFallback }
