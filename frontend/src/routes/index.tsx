import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useEffect } from 'react'
import { useAuth } from '@/auth/context'
import { roleHomePath } from '@/auth/types'

export const Route = createFileRoute('/')({
  component: IndexRedirect,
})

function IndexRedirect() {
  const { user } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (user) {
      void navigate({
        to: roleHomePath[user.role],
        replace: true,
      })
      return
    }

    void navigate({
      to: '/login',
      replace: true,
    })
  }, [navigate, user])

  return null
}
