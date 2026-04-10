import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react'
import { supabase } from '@/lib/supabase'
import { userService } from '@/services/auth.service'
import { MOCK_USER } from '@/lib/mockUser'
import type { UserRow } from '@/lib/database.types'
import type { Session } from '@supabase/supabase-js'

interface AuthState {
  session: Session | null
  user: UserRow | null
  loading: boolean
  isMock: boolean
}

interface AuthContextValue extends AuthState {
  refreshUser: () => Promise<void>
  enterDevMode: () => void
  exitDevMode: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    session: null, user: null, loading: true, isMock: false,
  })

  const loadUser = useCallback(async (session: Session | null) => {
    if (!session) {
      setState({ session: null, user: null, loading: false, isMock: false })
      return
    }
    try {
      const user = await userService.getById(session.user.id)
      setState({ session, user, loading: false, isMock: false })
    } catch {
      // getById 失败时仍然放行，user 为 null，_layout 会跳 onboarding
      setState({ session, user: null, loading: false, isMock: false })
    }
  }, [])

  useEffect(() => {
    // 超时兜底：5 秒内未响应则当做无 session 处理，避免永久转圈
    const timeout = setTimeout(() => {
      setState(prev => prev.loading ? { ...prev, loading: false } : prev)
    }, 5000)

    supabase.auth.getSession().then(({ data }) => {
      clearTimeout(timeout)
      loadUser(data.session)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'INITIAL_SESSION') return
      loadUser(session)
    })
    return () => {
      clearTimeout(timeout)
      subscription.unsubscribe()
    }
  }, [loadUser])

  const refreshUser = useCallback(async () => {
    if (state.isMock || !state.session) return
    const user = await userService.getById(state.session.user.id)
    setState(prev => ({ ...prev, user }))
  }, [state.session, state.isMock])

  const enterDevMode = useCallback(() => {
    setState({ session: null, user: MOCK_USER, loading: false, isMock: true })
  }, [])

  const exitDevMode = useCallback(() => {
    setState({ session: null, user: null, loading: false, isMock: false })
  }, [])

  return (
    <AuthContext.Provider value={{ ...state, refreshUser, enterDevMode, exitDevMode }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
