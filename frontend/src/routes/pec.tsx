import { createFileRoute } from '@tanstack/react-router'
import { requireAuthenticated, requireRole } from '@/auth/route-guards'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export const Route = createFileRoute('/pec')({
  beforeLoad: ({ context, location }) => {
    requireAuthenticated(context.auth, location.href)
    requireRole(context.auth, 'PEC')
  },
  component: PecPage,
})

function PecPage() {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8">
      <Card>
        <CardHeader>
          <CardTitle>PEC Dashboard</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            PEC reviews project proposals and records approval decisions
            (placeholder page).
          </p>
        </CardContent>
      </Card>
    </main>
  )
}
