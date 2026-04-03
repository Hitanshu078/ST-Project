import { createFileRoute, redirect } from '@tanstack/react-router'
import { useSignup } from './-useSignup'
import { ROLE_OPTIONS, roleHomePath } from '@/auth/types'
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

export const Route = createFileRoute('/signup/')({
  beforeLoad: ({ context }) => {
    if (typeof window === 'undefined') {
      return
    }

    const user = context.auth.getUser()
    if (user) {
      throw redirect({ to: roleHomePath[user.role] })
    }
  },
  component: SignupPage,
})

function SignupPage() {
  const {
    register,
    handleSubmit,
    onSubmit,
    watchedRole,
    errors,
    isSubmitting,
    error,
  } = useSignup()

  return (
    <main className="mx-auto flex min-h-[calc(100vh-57px)] w-full max-w-5xl items-center justify-center px-4 py-8">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Create account</CardTitle>
          <CardDescription>
            Sign up as a {watchedRole} to get started.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
            <div className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2">
              <p className="text-xs text-amber-900">
                New accounts are initially verified by admin. You can access
                your dashboard only after approval.
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input id="name" type="text" {...register('name')} />
              {errors.name ? (
                <p className="text-sm text-destructive">
                  {errors.name.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" {...register('email')} />
              {errors.email ? (
                <p className="text-sm text-destructive">
                  {errors.email.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" {...register('password')} />
              {errors.password ? (
                <p className="text-sm text-destructive">
                  {errors.password.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="role">Role</Label>
              <select
                id="role"
                {...register('role')}
                className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
              >
                {ROLE_OPTIONS.map((roleOption) => (
                  <option key={roleOption} value={roleOption}>
                    {roleOption}
                  </option>
                ))}
              </select>
              {errors.role ? (
                <p className="text-sm text-destructive">
                  {errors.role.message}
                </p>
              ) : null}
            </div>

            {watchedRole === 'PEC' && (
              <div className="space-y-2">
                <Label htmlFor="expertiseArea">Expertise Area</Label>
                <Input
                  id="expertiseArea"
                  type="text"
                  {...register('expertiseArea')}
                  placeholder="e.g. Geotechnical Engineering"
                />
                {errors.expertiseArea ? (
                  <p className="text-sm text-destructive">
                    {errors.expertiseArea.message}
                  </p>
                ) : null}
              </div>
            )}

            {error ? <p className="text-sm text-destructive">{error}</p> : null}

            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? 'Signing up...' : 'Sign up'}
            </Button>

            <p className="text-sm text-muted-foreground">
              Already have an account?{' '}
              <a href="/login" className="text-foreground underline">
                Login
              </a>
            </p>
          </form>
        </CardContent>
      </Card>
    </main>
  )
}
