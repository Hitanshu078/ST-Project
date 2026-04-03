import { useEffect, useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import type { SignupFormValues } from '@/components/signup/types'
import { useAuth } from '@/auth/context'
import { roleHomePath } from '@/auth/types'
import { signupSchema } from '@/components/signup/schema'

export function useSignup() {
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

    if (result.pendingVerification) {
      window.location.assign('/pending-verification')
      return
    }

    window.location.assign(roleHomePath[result.user.role])
  }

  return {
    register,
    handleSubmit,
    onSubmit,
    watchedRole,
    errors,
    isSubmitting,
    error,
  }
}
