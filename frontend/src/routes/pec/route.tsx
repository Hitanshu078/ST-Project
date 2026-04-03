import { Outlet, createFileRoute } from '@tanstack/react-router'
import {
  requireAuthenticated,
  requireRole,
  requireServerRole,
} from '@/auth/route-guards'

export const Route = createFileRoute('/pec')({
  beforeLoad: async ({ context, location }) => {
    await requireServerRole('PEC', location.href)

    if (context.auth.getUser()) {
      requireAuthenticated(context.auth, location.href)
      requireRole(context.auth, 'PEC')
    }
  },
  component: PecLayout,
})

function PecLayout() {
  return <Outlet />
}
