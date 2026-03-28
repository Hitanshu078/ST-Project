import { createFileRoute, redirect, useNavigate } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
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

const signupSchema = z.object({
  name: z.string().min(1, 'Name is required.'),
  email: z.email('Please enter a valid email.').refine(
    (email) => {
      const domain = email.split('@')[1]
      return domain && domain.includes('.')
    },
    { message: 'Please enter a valid email with a proper domain.' },
  ),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters.')
    .refine((pw) => /[A-Z]/.test(pw), {
      message: 'Password must contain at least one uppercase letter.',
    })
    .refine((pw) => /[a-z]/.test(pw), {
      message: 'Password must contain at least one lowercase letter.',
    })
    .refine((pw) => /[0-9]/.test(pw), {
      message: 'Password must contain at least one number.',
    })
    .refine((pw) => /[^A-Za-z0-9]/.test(pw), {
      message: 'Password must contain at least one special character.',
    }),
  role: z.enum(ROLE_OPTIONS),
  expertiseArea: z.string().optional()
}).superRefine((data, ctx) => {
  if (data.role === 'PEC' && (!data.expertiseArea || data.expertiseArea.trim() === '')) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Expertise Area is required for PEC members.',
      path: ['expertiseArea'],
    })
  }
})

type SignupFormValues = z.infer<typeof signupSchema>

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

  const [error, setError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      role: 'PI',
      expertiseArea: '',
    },
  })

  const watchedRole = watch('role')

  useEffect(() => {
    if (!user) {
      return
    }

    void navigate({
      to: roleHomePath[user.role],
      replace: true,
    })
  }, [navigate, user])

  const onSubmit = async (values: SignupFormValues) => {
    setError(null)

    const result = await signup({
      name: values.name,
      email: values.email,
      password: values.password,
      role: values.role,
      expertiseArea: values.expertiseArea,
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
          <CardDescription>
            Create a dummy account to test role-based pages.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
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
                className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex h-9 w-full rounded-md border px-3 py-1 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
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
                <Input id="expertiseArea" type="text" {...register('expertiseArea')} placeholder="e.g. Geotechnical Engineering" />
                {errors.expertiseArea ? (
                  <p className="text-sm text-destructive">
                    {errors.expertiseArea.message}
                  </p>
                ) : null}
              </div>
            )}

            {error ? <p className="text-sm text-destructive">{error}</p> : null}

            <Button type="submit" className="w-full" disabled={isSubmitting}>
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
