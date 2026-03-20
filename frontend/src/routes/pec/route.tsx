import { Outlet, createFileRoute } from '@tanstack/react-router'
import { requireAuthenticated, requireRole } from '@/auth/route-guards'

export const Route = createFileRoute('/pec')({
  beforeLoad: ({ context, location }) => {
    requireAuthenticated(context.auth, location.href)
    requireRole(context.auth, 'PEC')
  },
  component: PecLayout,
})

function PecLayout() {
  return <Outlet />
}
