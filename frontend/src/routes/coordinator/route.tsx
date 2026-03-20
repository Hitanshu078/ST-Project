import { Outlet, createFileRoute } from '@tanstack/react-router'
import { requireAuthenticated, requireRole } from '@/auth/route-guards'

export const Route = createFileRoute('/coordinator')({
  beforeLoad: ({ context, location }) => {
    requireAuthenticated(context.auth, location.href)
    requireRole(context.auth, 'Coordinator')
  },
  component: CoordinatorLayout,
})

function CoordinatorLayout() {
  return <Outlet />
}
