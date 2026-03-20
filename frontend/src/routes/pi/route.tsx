import { Outlet, createFileRoute } from '@tanstack/react-router'
import { requireAuthenticated, requireRole } from '@/auth/route-guards'

export const Route = createFileRoute('/pi')({
  beforeLoad: ({ context, location }) => {
    requireAuthenticated(context.auth, location.href)
    requireRole(context.auth, 'PI')
  },
  component: PiLayout,
})

function PiLayout() {
  return <Outlet />
}
