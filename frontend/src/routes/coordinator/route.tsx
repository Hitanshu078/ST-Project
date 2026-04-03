import { Outlet, createFileRoute } from '@tanstack/react-router'
import {
  requireAuthenticated,
  requireRole,
  requireServerRole,
} from '@/auth/route-guards'

export const Route = createFileRoute('/coordinator')({
  beforeLoad: async ({ context, location }) => {
    await requireServerRole('Coordinator', location.href)

    if (context.auth.getUser()) {
      requireAuthenticated(context.auth, location.href)
      requireRole(context.auth, 'Coordinator')
    }
  },
  component: CoordinatorLayout,
})

function CoordinatorLayout() {
  return <Outlet />
}
