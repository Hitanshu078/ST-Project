import { Outlet, createFileRoute } from '@tanstack/react-router'
import {
  requireAuthenticated,
  requireRole,
  requireServerRole,
} from '@/auth/route-guards'

export const Route = createFileRoute('/pi')({
  beforeLoad: async ({ context, location }) => {
    await requireServerRole('PI', location.href)

    if (context.auth.getUser()) {
      requireAuthenticated(context.auth, location.href)
      requireRole(context.auth, 'PI')
    }
  },
  component: PiLayout,
})

function PiLayout() {
  return <Outlet />
}
