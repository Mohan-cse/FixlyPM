import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { INITIAL_NOTIFICATIONS } from '../data/mockUsers'
import { readStorage, writeStorage, generateDemoId } from '../utils/storage'

const NotificationContext = createContext(null)

export function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState(() => {
    const saved = readStorage('notifications', null)
    return Array.isArray(saved) ? saved : INITIAL_NOTIFICATIONS
  })

  useEffect(() => {
    writeStorage('notifications', notifications)
  }, [notifications])

  const addNotification = useCallback(({ recipientRole, recipientId, title, message, bookingId = null }) => {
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
  }, [])

  const markAsRead = useCallback((notificationId) => {
    setNotifications((prev) =>
      prev.map((item) => (item.id === notificationId ? { ...item, read: true } : item))
    )
  }, [])

  const markAllAsRead = useCallback((recipientRole, recipientId) => {
    setNotifications((prev) =>
      prev.map((item) =>
        item.recipientRole === recipientRole && item.recipientId === recipientId
          ? { ...item, read: true }
          : item
      )
    )
  }, [])

  const getNotificationsForUser = useCallback(
    (recipientRole, recipientId) =>
      notifications.filter(
        (item) => item.recipientRole === recipientRole && item.recipientId === recipientId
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
