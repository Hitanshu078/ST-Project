import { Bell } from 'lucide-react'
import type { NotificationResponseDTO } from '@/lib/api/notificationService'
import { NotificationItem } from './NotificationItem'

interface NotificationListProps {
  notifications: NotificationResponseDTO[]
  loading: boolean
  onMarkAsRead: (id: string) => void
}

export function NotificationList({ notifications, loading, onMarkAsRead }: NotificationListProps) {
  if (loading && notifications.length === 0) {
    return <div className="p-4 text-center text-sm text-muted-foreground">Loading...</div>
  }

  if (notifications.length === 0) {
    return (
      <div className="p-8 text-center">
        <Bell className="mx-auto h-8 w-8 text-muted-foreground/20" />
        <p className="mt-2 text-sm text-muted-foreground">All caught up!</p>
      </div>
    )
  }

  return (
    <div className="grid divide-y">
      {notifications.map((notification) => (
        <NotificationItem
          key={notification.id}
          notification={notification}
          onMarkAsRead={onMarkAsRead}
        />
      ))}
    </div>
  )
}
