import { Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { useAuth } from '@/auth/context'
import { Button } from '@/components/ui/button'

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
        ) : null}
      </div>
    </header>
  )
}
