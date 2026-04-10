import { useState } from 'react'
import {
  View, Text, KeyboardAvoidingView, Platform,
  StyleSheet, ScrollView, TouchableOpacity,
} from 'react-native'
import { useRouter } from 'expo-router'
import { authService } from '@/services/auth.service'
import { useAuth } from '@/hooks/useAuth'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { COLORS, SPACING, RADIUS } from '@/constants'

export default function LoginScreen() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const { enterDevMode } = useAuth()
  const router = useRouter()

  const handleContinue = async () => {
    setError('')
    const trimmed = email.trim().toLowerCase()
    if (!trimmed.includes('@')) {
      setError('请输入正确的邮箱地址')
      return
    }
    setLoading(true)
    try {
      await authService.sendOTP(trimmed)
      router.push({ pathname: '/(auth)/verify', params: { email: trimmed } })
    } catch (e: any) {
      setError(e.message ?? '发送失败，请重试')
    } finally {
      setLoading(false)
    }
  }

  const handleDevMode = () => {
    enterDevMode()
    router.replace('/(tabs)')
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.inner} keyboardShouldPersistTaps="handled">
        <View style={styles.hero}>
          <Text style={styles.emoji}>🀄</Text>
          <Text style={styles.title}>麻了德了</Text>
          <Text style={styles.subtitle}>澳洲华人游戏社交圈</Text>
        </View>

        <View style={styles.form}>
          <Input
            label="邮箱"
            placeholder="your@email.com"
            value={email}
            onChangeText={v => { setEmail(v); setError('') }}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="done"
            onSubmitEditing={handleContinue}
          />
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <Button
            label="继续"
            onPress={handleContinue}
            loading={loading}
            size="lg"
            style={styles.btn}
          />
          <Text style={styles.disclaimer}>
            我们会向你的邮箱发送一次性验证码，无需密码
          </Text>
        </View>

        {/* 开发测试入口 */}
        <TouchableOpacity style={styles.devBtn} onPress={handleDevMode}>
          <Text style={styles.devLabel}>🛠 开发测试（跳过登录）</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  inner: {
    flexGrow: 1, justifyContent: 'center',
    padding: SPACING.xxl, gap: SPACING.xxxl,
  },
  hero: { alignItems: 'center', gap: SPACING.sm },
  emoji: { fontSize: 64 },
  title: { fontSize: 34, fontWeight: '700', color: COLORS.label, letterSpacing: 0.3 },
  subtitle: { fontSize: 16, color: COLORS.labelTertiary },
  form: { gap: SPACING.lg },
  error: { fontSize: 14, color: COLORS.primary, textAlign: 'center' },
  btn: { marginTop: SPACING.xs },
  disclaimer: {
    fontSize: 13, color: COLORS.labelTertiary,
    textAlign: 'center', lineHeight: 18,
  },
  devBtn: {
    alignItems: 'center', paddingVertical: SPACING.sm,
    borderWidth: 1, borderColor: COLORS.separatorThin,
    borderRadius: RADIUS.md, borderStyle: 'dashed',
  },
  devLabel: { fontSize: 13, color: COLORS.labelTertiary },
})
