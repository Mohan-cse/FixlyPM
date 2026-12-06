import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { INITIAL_NOTIFICATIONS } from '../data/mockUsers'
import { readStorage, writeStorage, generateDemoId } from '../utils/storage'
import { supabase, isSupabaseConfigured } from '../lib/supabase'
import { mapNotificationRow } from '../lib/supabaseMappers'

const NotificationContext = createContext(null)

export function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState(() => {
    if (isSupabaseConfigured) return []
    const saved = readStorage('notifications', null)
    return Array.isArray(saved) ? saved : INITIAL_NOTIFICATIONS
  })

  useEffect(() => {
    if (!isSupabaseConfigured) {
      writeStorage('notifications', notifications)
    }
  }, [notifications])

  const fetchNotifications = useCallback(async (userId) => {
    if (!isSupabaseConfigured || !supabase || !userId) {
      if (isSupabaseConfigured) setNotifications([])
      return
    }
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('recipient_id', userId)
      .order('created_at', { ascending: false })

    if (!error && Array.isArray(data)) {
      setNotifications(data.map(mapNotificationRow))
    }
  }, [])

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return

    let channel = null
    let mounted = true

    const setup = async (userId) => {
      if (!mounted) return
      await fetchNotifications(userId)

      if (channel) {
        supabase.removeChannel(channel)
        channel = null
      }
      if (!userId) return

      channel = supabase
        .channel(`notifications-${userId}`)
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'notifications',
            filter: `recipient_id=eq.${userId}`,
          },
          () => {
            fetchNotifications(userId)
          }
        )
        .subscribe()
    }

    supabase.auth.getSession().then(({ data }) => {
      setup(data?.session?.user?.id || null)
    })

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      setup(session?.user?.id || null)
    })

    return () => {
      mounted = false
      authListener?.subscription?.unsubscribe()
      if (channel) supabase.removeChannel(channel)
    }
  }, [fetchNotifications])

  const addNotification = useCallback(
    ({ recipientRole, recipientId, title, message, bookingId = null }) => {
      if (isSupabaseConfigured) {
        // In Supabase mode, triggers and RPCs create notifications securely on the server.
        return null
      }
      const entry = {
        id: generateDemoId('NTF'),
        recipientRole,
        recipientId,
        title,
        message,
        bookingId,
        read: false,
        createdAt: new Date().toISOString(),
      }
      setNotifications((prev) => [entry, ...prev])
      return entry
    },
    []
  )

  const markAsRead = useCallback(async (notificationId) => {
    setNotifications((prev) =>
      prev.map((item) => (item.id === notificationId ? { ...item, read: true } : item))
    )
    if (isSupabaseConfigured && supabase) {
      await supabase.from('notifications').update({ read: true }).eq('id', notificationId)
    }
  }, [])

  const markAllAsRead = useCallback(async (recipientRole, recipientId) => {
    setNotifications((prev) =>
      prev.map((item) =>
        item.recipientRole === recipientRole && item.recipientId === recipientId
          ? { ...item, read: true }
          : item
      )
    )
    if (isSupabaseConfigured && supabase && recipientId) {
      await supabase
        .from('notifications')
        .update({ read: true })
        .eq('recipient_id', recipientId)
        .eq('read', false)
    }
  }, [])

  const getNotificationsForUser = useCallback(
    (recipientRole, recipientId) =>
      notifications.filter(
        (item) =>
          (isSupabaseConfigured || item.recipientRole === recipientRole) &&
          item.recipientId === recipientId
      ),
    [notifications]
  )

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        addNotification,
        markAsRead,
        markAllAsRead,
        getNotificationsForUser,
      }}
    >
      {children}
    </NotificationContext.Provider>
  )
}

export function useNotifications() {
  const ctx = useContext(NotificationContext)
  if (!ctx) {
    throw new Error('useNotifications must be used within NotificationProvider')
  }
  return ctx
}
