import { useEffect, useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { useAuth } from '@/auth/context'
import { roleHomePath } from '@/auth/types'

export const loginSchema = z.object({
  email: z
    .string()
    .email('Please enter a valid email.')
    .refine(
      (email) => {
        const domain = email.split('@')[1]
        return domain && domain.includes('.')
      },
      { message: 'Please enter a valid email with a proper domain.' },
    ),
  password: z.string().min(1, 'Password is required.'),
})

export type LoginFormValues = z.infer<typeof loginSchema>

export function useLogin(redirectPath?: string) {
  const { login, user } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  })

  useEffect(() => {
    if (!user) {
      return
    }

    void navigate({
      to: roleHomePath[user.role],
      replace: true,
    })
  }, [navigate, user])

  const onSubmit = async (values: LoginFormValues) => {
    setError(null)

    const result = await login({
      email: values.email,
      password: values.password,
    })

    if (!result.ok) {
      if (result.error.toLowerCase().includes('disabled')) {
        window.location.assign('/pending-verification')
        return
      }

      setError(result.error)
      return
    }

    if (redirectPath && redirectPath.startsWith('/')) {
      window.location.assign(redirectPath)
      return
    }

    window.location.assign(roleHomePath[result.user.role])
  }

  return {
    register,
    handleSubmit,
    onSubmit,
    errors,
    isSubmitting,
    error,
  }
}
