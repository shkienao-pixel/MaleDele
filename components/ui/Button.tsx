import * as React from 'react'
import { TouchableOpacity, Text, ActivityIndicator, type ViewStyle } from 'react-native'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'flex-row items-center justify-center rounded-xl',
  {
    variants: {
      variant: {
        default:     'bg-primary active:opacity-80',
        destructive: 'bg-destructive active:opacity-80',
        outline:     'border border-input bg-background active:bg-accent',
        secondary:   'bg-secondary active:opacity-80',
        ghost:       'active:bg-accent',
        link:        'active:opacity-70',
      },
      size: {
        default: 'h-12 px-6',
        sm:      'h-9 px-4 rounded-lg',
        lg:      'h-14 px-8',
        icon:    'h-10 w-10',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
)

const buttonTextVariants = cva(
  'font-semibold',
  {
    variants: {
      variant: {
        default:     'text-primary-foreground',
        destructive: 'text-white',
        outline:     'text-foreground',
        secondary:   'text-secondary-foreground',
        ghost:       'text-foreground',
        link:        'text-primary underline',
      },
      size: {
        default: 'text-base',
        sm:      'text-sm',
        lg:      'text-lg',
        icon:    'text-base',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
)

interface ButtonProps
  extends React.ComponentPropsWithoutRef<typeof TouchableOpacity>,
    VariantProps<typeof buttonVariants> {
  label: string
  loading?: boolean
  style?: ViewStyle
}

export function Button({ label, variant, size, loading, disabled, className, style, ...props }: ButtonProps) {
  const isDisabled = disabled || loading
  const isLight = variant === 'outline' || variant === 'ghost' || variant === 'secondary'
  return (
    <TouchableOpacity
      className={cn(buttonVariants({ variant, size }), isDisabled && 'opacity-50', className as string)}
      style={style}
      disabled={isDisabled}
      activeOpacity={0.8}
      {...props}
    >
      {loading
        ? <ActivityIndicator color={isLight ? '#000' : '#fff'} size="small" />
        : <Text className={cn(buttonTextVariants({ variant, size }))}>{label}</Text>
      }
    </TouchableOpacity>
  )
}

export { buttonVariants }
