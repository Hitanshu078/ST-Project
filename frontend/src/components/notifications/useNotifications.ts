import { useState, useEffect, useCallback } from 'react'
import { useAuth } from '@/auth/context'
import { notificationService, type NotificationResponseDTO } from '@/lib/api/notificationService'

export function useNotifications() {
  const { user } = useAuth()
  const [notifications, setNotifications] = useState<NotificationResponseDTO[]>([])
  const [loading, setLoading] = useState(false)

  const fetchNotifications = useCallback(async () => {
    if (!user?.id) {
      return
    }
    try {
      setLoading(true)
      const data = await notificationService.getNotifications(user.id)
      setNotifications(data)
    } catch (err) {
      // Keep errors visible for now
      console.error('useNotifications: Failed to fetch notifications:', err)
    } finally {
      setLoading(false)
    }
  }, [user?.id])

  useEffect(() => {
    if (user?.id) {
      fetchNotifications()
      // Polling every 30 seconds
      const interval = setInterval(fetchNotifications, 30000)
      return () => clearInterval(interval)
    }
  }, [user?.id, fetchNotifications])

  const markAsRead = async (id: string) => {
    try {
      await notificationService.markAsRead(id)
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      )
    } catch (err) {
      console.error('useNotifications: Failed to mark as read:', err)
    }
  }

  const unreadCount = notifications.filter((n) => !n.isRead).length

  return {
    notifications,
    loading,
    unreadCount,
    markAsRead,
    refresh: fetchNotifications,
  }
}
