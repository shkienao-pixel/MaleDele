import { useState } from 'react'
import {
  View, Text, TextInput, TouchableOpacity,
  KeyboardAvoidingView, Platform, StyleSheet,
} from 'react-native'
import { useRouter, useLocalSearchParams } from 'expo-router'
import { authService, userService } from '@/services/auth.service'
import { Button } from '@/components/ui/Button'
import { COLORS, SPACING, RADIUS } from '@/constants'

export default function VerifyScreen() {
  const { email } = useLocalSearchParams<{ email: string }>()
  const [code, setCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [resending, setResending] = useState(false)
  const [error, setError] = useState('')
  const [resendMsg, setResendMsg] = useState('')
  const router = useRouter()

  const handleVerify = async (overrideCode?: string) => {
    const token = overrideCode ?? code
    if (token.length < 6) return
    setError('')
    setLoading(true)
    try {
      const session = await authService.verifyOTP(email, token)
      if (!session) throw new Error('验证失败')
      const user = await userService.getById(session.user.id)
      if (user) {
        router.replace('/')
      } else {
        router.replace('/(auth)/onboarding')
      }
    } catch (e: any) {
      setError('验证码不对或已过期，请重试')
      setCode('')
    } finally {
      setLoading(false)
    }
  }

  const handleResend = async () => {
    setResending(true)
    setResendMsg('')
    setError('')
    try {
      await authService.sendOTP(email)
      setResendMsg(`新验证码已发送至 ${email}`)
    } catch (e: any) {
      setError(e.message ?? '发送失败')
    } finally {
      setResending(false)
    }
  }

  const handleCodeChange = (v: string) => {
    const digits = v.replace(/\D/g, '').slice(0, 6)
    setCode(digits)
    setError('')
    if (digits.length === 6) {
      // auto-submit: pass digits directly to avoid stale closure over `code`
      setTimeout(() => handleVerify(digits), 0)
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.inner}>
        <View style={styles.header}>
          <Text style={styles.title}>输入验证码</Text>
          <Text style={styles.subtitle}>验证码已发送至</Text>
          <Text style={styles.email}>{email}</Text>
        </View>

        <TextInput
          style={[styles.codeInput, error ? styles.codeInputError : null]}
          value={code}
          onChangeText={handleCodeChange}
          keyboardType="number-pad"
          maxLength={6}
          autoFocus
          placeholder="000000"
          placeholderTextColor={COLORS.labelQuaternary}
        />

        {error ? <Text style={styles.error}>{error}</Text> : null}
        {resendMsg ? <Text style={styles.resendMsg}>{resendMsg}</Text> : null}

        <Button
          label="验证"
          onPress={handleVerify}
          loading={loading}
          disabled={code.length < 6}
          size="lg"
        />

        <TouchableOpacity onPress={handleResend} disabled={resending}>
          <Text style={styles.resend}>
            {resending ? '发送中...' : '没收到？重新发送'}
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  inner: {
    flex: 1, padding: SPACING.xxl,
    justifyContent: 'center', gap: SPACING.xl,
  },
  header: { gap: SPACING.xs },
  title: { fontSize: 28, fontWeight: '700', color: COLORS.label },
  subtitle: { fontSize: 16, color: COLORS.labelTertiary },
  email: { fontSize: 16, fontWeight: '600', color: COLORS.label },
  codeInput: {
    fontSize: 36, fontWeight: '700', letterSpacing: 12,
    textAlign: 'center', color: COLORS.label,
    backgroundColor: COLORS.surface, borderRadius: RADIUS.lg,
    paddingVertical: SPACING.lg, paddingHorizontal: SPACING.xl,
    borderWidth: 1, borderColor: COLORS.separatorThin,
  },
  codeInputError: { borderColor: COLORS.primary },
  error: { fontSize: 14, color: COLORS.primary, textAlign: 'center' },
  resendMsg: { fontSize: 14, color: COLORS.success, textAlign: 'center' },
  resend: {
    textAlign: 'center', fontSize: 15,
    color: COLORS.info, fontWeight: '500',
  },
})
