import { createFileRoute, redirect } from '@tanstack/react-router'
import { roleHomePath } from '@/auth/types'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export const Route = createFileRoute('/pending-verification/')({
  beforeLoad: ({ context }) => {
    if (typeof window === 'undefined') {
      return
    }

    const user = context.auth.getUser()
    if (user) {
      throw redirect({ to: roleHomePath[user.role] })
    }
  },
  component: PendingVerificationPage,
})

function PendingVerificationPage() {
  return (
    <main className="mx-auto flex min-h-[calc(100vh-57px)] w-full max-w-5xl items-center justify-center px-4 py-8">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Account Access Restricted</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Your account is currently not allowed to access this system.
          </p>
          <p className="text-sm text-muted-foreground">
            If you recently signed up, your account may still be under admin
            verification.
          </p>
          <p className="text-sm text-muted-foreground">
            If you previously had access, your account access may have been
            revoked. Please contact an admin for status or reactivation.
          </p>
        </CardContent>
      </Card>
    </main>
  )
}
