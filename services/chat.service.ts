import { supabase } from '@/lib/supabase'
import type { MessageWithUser } from '@/lib/database.types'

export const chatService = {
  async getMessages(lobbyId: string): Promise<MessageWithUser[]> {
    const { data, error } = await supabase
      .from('messages')
      .select('*, user:users(*)')
      .eq('lobby_id', lobbyId)
      .order('created_at', { ascending: true })
    if (error) throw error
    return data ?? []
  },

  async sendText(lobbyId: string, userId: string, content: string): Promise<MessageWithUser> {
    const { data, error } = await supabase
      .from('messages')
      .insert({ lobby_id: lobbyId, user_id: userId, content })
      .select('*, user:users(*)')
      .single()
    if (error) throw error
    return data
  },

  async uploadImage(lobbyId: string, userId: string, uri: string): Promise<void> {
    const ext = uri.split('.').pop() ?? 'jpg'
    const filename = `${lobbyId}/${userId}-${Date.now()}.${ext}`

    const response = await fetch(uri)
    const blob = await response.blob()

    const { error: uploadError } = await supabase.storage
      .from('chat-images')
      .upload(filename, blob, { contentType: `image/${ext}` })
    if (uploadError) throw uploadError

    const { data } = supabase.storage.from('chat-images').getPublicUrl(filename)

    const { error } = await supabase
      .from('messages')
      .insert({ lobby_id: lobbyId, user_id: userId, image_url: data.publicUrl })
    if (error) throw error
  },

  subscribeToMessages(
    lobbyId: string,
    onNew: (msg: MessageWithUser) => void,
  ) {
    return supabase
      .channel(`chat-${lobbyId}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `lobby_id=eq.${lobbyId}`,
      }, async (payload) => {
        const { data } = await supabase
          .from('messages')
          .select('*, user:users(*)')
          .eq('id', payload.new.id)
          .single()
        if (data) onNew(data)
      })
      .subscribe()
  },
}
