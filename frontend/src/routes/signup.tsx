import { createFileRoute, redirect, useNavigate } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import type { Role } from '@/auth/types'
import { useAuth } from '@/auth/context'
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

export const Route = createFileRoute('/signup')({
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
  const { signup, user } = useAuth()
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<Role>('PI')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!user) {
      return
    }

    void navigate({
      to: roleHomePath[user.role],
      replace: true,
    })
  }, [navigate, user])

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)

    const result = signup({
      name,
      email,
      password,
      role,
    })

    if (!result.ok) {
      setError(result.error)
      return
    }

    window.location.assign(roleHomePath[result.user.role])
  }

  return (
    <main className="mx-auto flex min-h-[calc(100vh-57px)] w-full max-w-5xl items-center justify-center px-4 py-8">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Create account</CardTitle>
          <CardDescription>TODO: INSERT DESCRIPTION</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={onSubmit}>
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="role">Role</Label>
              <select
                id="role"
                value={role}
                onChange={(event) => setRole(event.target.value as Role)}
                className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex h-9 w-full rounded-md border px-3 py-1 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
              >
                {ROLE_OPTIONS.map((roleOption) => (
                  <option key={roleOption} value={roleOption}>
                    {roleOption}
                  </option>
                ))}
              </select>
            </div>

            {error ? <p className="text-sm text-destructive">{error}</p> : null}

            <Button type="submit" className="w-full">
              Sign up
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
