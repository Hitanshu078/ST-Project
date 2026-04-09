import { Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { NotificationResponseDTO } from '@/lib/api/notificationService'

interface NotificationItemProps {
  notification: NotificationResponseDTO
  onMarkAsRead: (id: string) => void
}

export function NotificationItem({ notification, onMarkAsRead }: NotificationItemProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-1 p-4 text-sm transition-colors hover:bg-muted/50",
        !notification.isRead && "bg-muted/30"
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <span className={cn("font-medium", !notification.isRead && "text-primary")}>
          {notification.title}
        </span>
        {!notification.isRead && (
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6 shrink-0"
            onClick={(e) => {
              e.stopPropagation()
              onMarkAsRead(notification.id)
            }}
          >
            <Check className="h-3 w-3" />
          </Button>
        )}
      </div>
      <p className="text-muted-foreground text-xs line-clamp-2">
        {notification.message}
      </p>
      <span className="text-[10px] text-muted-foreground/60 mt-1">
        {new Date(notification.createdAt).toLocaleString()}
      </span>
    </div>
  )
}
