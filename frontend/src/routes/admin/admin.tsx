import { createFileRoute } from '@tanstack/react-router'
import { requireAuthenticated, requireRole } from '@/auth/route-guards'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export const Route = createFileRoute('/admin/admin')({
  beforeLoad: ({ context, location }) => {
    requireAuthenticated(context.auth, location.href)
    requireRole(context.auth, 'Admin')
  },
  component: AdminPage,
})

function AdminPage() {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8">
      <Card>
        <CardHeader>
          <CardTitle>Admin Dashboard</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Admin manages users and role assignments (placeholder page).
          </p>
        </CardContent>
      </Card>
    </main>
  )
}
