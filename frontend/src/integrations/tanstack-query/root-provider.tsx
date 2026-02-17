import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useRouter } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { authApi } from '@/auth/context'

export function getContext() {
  const queryClient = new QueryClient()
  return {
    queryClient,
    auth: authApi,
  }
}

export default function TanStackQueryProvider({
  children,
}: {
  children: ReactNode
}) {
  const router = useRouter()

  return (
    <QueryClientProvider client={router.options.context.queryClient}>
      {children}
    </QueryClientProvider>
  )
}
