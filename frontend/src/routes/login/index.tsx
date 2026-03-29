import { createFileRoute, redirect } from '@tanstack/react-router'
import { roleHomePath } from '@/auth/types'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

import { useLogin } from './-useLogin'

type LoginSearch = {
  redirect?: string
}

export const Route = createFileRoute('/login/')({
  validateSearch: (search: Record<string, unknown>): LoginSearch => ({
    redirect: typeof search.redirect === 'string' ? search.redirect : undefined,
  }),
  beforeLoad: ({ context }) => {
    if (typeof window === 'undefined') {
      return
    }

    const user = context.auth.getUser()
    if (user) {
      throw redirect({ to: roleHomePath[user.role] })
    }
  },
  component: LoginPage,
})

function LoginPage() {
  const search = Route.useSearch()
  const {
    register,
    handleSubmit,
    onSubmit,
    errors,
    isSubmitting,
    error,
  } = useLogin(search.redirect)

  return (
    <main className="mx-auto flex min-h-[calc(100vh-57px)] w-full max-w-5xl items-center justify-center px-4 py-8">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Login</CardTitle>
          <CardDescription>
            Use your dummy account credentials to continue.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" {...register("email")} />
              {errors.email && (
                <p className="text-sm text-destructive">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" {...register("password")} />
              {errors.password && (
                <p className="text-sm text-destructive">
                  {errors.password.message}
                </p>
              )}
            </div>

            {error ? <p className="text-sm text-destructive">{error}</p> : null}

            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? 'Signing in...' : 'Sign in'}
            </Button>

            <p className="text-sm text-muted-foreground">
              New user?{' '}
              <a href="/signup" className="text-foreground underline">
                Create an account
              </a>
            </p>
          </form>
        </CardContent>
      </Card>
    </main>
  )
}
