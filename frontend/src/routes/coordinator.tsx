import { createFileRoute } from '@tanstack/react-router'
import { requireAuthenticated, requireRole } from '@/auth/route-guards'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export const Route = createFileRoute('/coordinator')({
  beforeLoad: ({ context, location }) => {
    requireAuthenticated(context.auth, location.href)
    requireRole(context.auth, 'Coordinator')
  },
  component: CoordinatorPage,
})

function CoordinatorPage() {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8">
      <Card>
        <CardHeader>
          <CardTitle>Coordinator Dashboard</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Coordinator routes PI proposals to PEC for review (placeholder
            page).
          </p>
        </CardContent>
      </Card>
    </main>
  )
}
