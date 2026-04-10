import { supabase } from '@/lib/supabase'
import type { Database, UserRow } from '@/lib/database.types'

type UserInsert = Database['public']['Tables']['users']['Insert']
type UserUpdate = Database['public']['Tables']['users']['Update']

export const authService = {
  async sendOTP(email: string) {
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { shouldCreateUser: true },
    })
    if (error) throw error
  },

  async verifyOTP(email: string, token: string) {
    const { data, error } = await supabase.auth.verifyOtp({
      email,
      token,
      type: 'email',
    })
    if (error) throw error
    return data.session
  },

  async signOut() {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
  },

  async getSession() {
    const { data } = await supabase.auth.getSession()
    return data.session
  },
}

export const userService = {
  async getById(id: string): Promise<UserRow | null> {
    const { data } = await supabase
      .from('users')
      .select('*')
      .eq('id', id)
      .single()
    return data
  },

  async create(user: UserInsert): Promise<UserRow> {
    const { data, error } = await supabase
      .from('users')
      .insert(user)
      .select()
      .single()
    if (error) throw error
    return data
  },

  async update(id: string, updates: UserUpdate): Promise<UserRow> {
    const { data, error } = await supabase
      .from('users')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    if (error) throw error
    return data
  },

  async uploadAvatar(userId: string, uri: string): Promise<string> {
    const ext = uri.split('.').pop() ?? 'jpg'
    const path = `avatars/${userId}.${ext}`
    const response = await fetch(uri)
    const blob = await response.blob()

    const { error } = await supabase.storage
      .from('user-avatars')
      .upload(path, blob, { upsert: true, contentType: `image/${ext}` })
    if (error) throw error

    const { data } = supabase.storage.from('user-avatars').getPublicUrl(path)
    return data.publicUrl
  },
}
