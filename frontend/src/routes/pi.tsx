import { createFileRoute } from '@tanstack/react-router'
import { requireAuthenticated, requireRole } from '@/auth/route-guards'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export const Route = createFileRoute('/pi')({
  beforeLoad: ({ context, location }) => {
    requireAuthenticated(context.auth, location.href)
    requireRole(context.auth, 'PI')
  },
  component: PiPage,
})

function PiPage() {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8">
      <Card>
        <CardHeader>
          <CardTitle>PI Dashboard</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            PI can submit and track proposal status here (placeholder page).
          </p>
        </CardContent>
      </Card>
    </main>
  )
}
