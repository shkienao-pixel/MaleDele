import '../global.css'
import { useEffect } from 'react'
import { Platform, LogBox } from 'react-native'
import { Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { useAuth } from '@/hooks/useAuth'
import { AuthProvider } from '@/contexts/AuthContext'
import { useRouter, useSegments } from 'expo-router'

// 直接在浏览器访问 /create-lobby 等页面时，没有导航历史，
// GO_BACK 无法处理会触发阻塞式 LogBox 覆盖层，仅开发环境需要
LogBox.ignoreLogs(["The action 'GO_BACK' was not handled"])

export default function RootLayout() {
  return (
    <AuthProvider>
      <RootLayoutInner />
    </AuthProvider>
  )
}

function RootLayoutInner() {
  const { session, user, loading, isMock } = useAuth()
  const segments = useSegments()
  const router = useRouter()

  useEffect(() => {
    if (loading) return
    const inAuthGroup = segments[0] === '(auth)'
    const isLoggedIn = !!session || isMock   // 真实登录 or 开发测试

    if (!isLoggedIn && !inAuthGroup) {
      router.replace('/(auth)/login')
    } else if (isLoggedIn && inAuthGroup) {
      router.replace('/(tabs)')
    }
  }, [session, user, loading, isMock, segments])

  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="create-lobby" options={{ presentation: Platform.OS === 'web' ? 'card' : 'modal' }} />
        <Stack.Screen name="profile" options={{ presentation: Platform.OS === 'web' ? 'card' : 'modal' }} />
        <Stack.Screen name="lobby/[id]" />
        <Stack.Screen name="lobby/[id]/chat" />
      </Stack>
    </>
  )
}
