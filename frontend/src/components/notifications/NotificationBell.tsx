import { useState, useEffect, useRef } from 'react'
import { Bell } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useNotifications } from '@/components/notifications/useNotifications'
import { NotificationList } from '@/components/notifications/NotificationList'

export function NotificationBell() {
  const { notifications, loading, unreadCount, markAsRead } = useNotifications()
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <div className="relative" ref={dropdownRef}>
      <Button
        variant="ghost"
        size="icon"
        className="relative h-8 w-8 rounded-full"
        onClick={() => setIsOpen(!isOpen)}
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <Badge 
            variant="destructive" 
            className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full p-0 text-[10px]"
          >
            {unreadCount}
          </Badge>
        )}
      </Button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 origin-top-right rounded-md border bg-popover text-popover-foreground shadow-lg animate-in fade-in zoom-in-95 duration-100 z-50">
          <div className="flex items-center justify-between border-b p-4">
            <div className="flex flex-col">
              <h3 className="font-semibold text-sm">Notifications</h3>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium">Updates</p>
            </div>
            <Badge variant="secondary" className="h-5 text-[10px] px-1.5 font-bold">
              {unreadCount} NEW
            </Badge>
          </div>
          
          <div className="max-h-[400px] overflow-y-auto">
            <NotificationList 
              notifications={notifications} 
              loading={loading} 
              onMarkAsRead={markAsRead} 
            />
          </div>
          
          {notifications.length > 0 && (
            <div className="border-t p-2 text-center">
              <Button 
                variant="ghost" 
                size="sm" 
                className="w-full text-xs font-medium text-muted-foreground hover:text-primary transition-colors" 
                onClick={() => setIsOpen(false)}
              >
                Close Panel
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
