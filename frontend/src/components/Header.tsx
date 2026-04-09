import { Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { useAuth } from '@/auth/context'
import { Button } from '@/components/ui/button'
import { NotificationBell } from './notifications/NotificationBell'

export default function Header() {
  const { isAuthenticated, logout } = useAuth()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  return (
    <header className="border-b bg-background">
      <div className="mx-auto flex h-14.25 w-full max-w-5xl items-center justify-between px-4">
        <Link to="/" className="text-sm font-semibold">
          SEHRA
        </Link>

        {mounted && isAuthenticated ? (
          <div className="flex items-center gap-4">
            <NotificationBell />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                logout()
                window.location.assign('/login')
              }}
            >
              Logout
            </Button>
          </div>
        ) : null}

      </div>
    </header>
  )
}
