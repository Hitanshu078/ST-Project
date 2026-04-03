import {
  HeadContent,
  Scripts,
  createRootRouteWithContext,
  useRouterState,
} from '@tanstack/react-router'
import { useEffect, useMemo, useRef, useState } from 'react'
import { TanStackDevtools } from '@tanstack/react-devtools'
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools'
import { Toaster } from 'sonner'
import appCss from '../styles.css?url'
import Header from '../components/Header'

import TanStackQueryProvider from '../integrations/tanstack-query/root-provider'
import TanStackQueryDevtools from '../integrations/tanstack-query/devtools'

import type { QueryClient } from '@tanstack/react-query'
import type { AuthApi } from '@/auth/context'
import { AuthProvider } from '@/auth/context'

interface MyRouterContext {
  queryClient: QueryClient
  auth: AuthApi
}

export const Route = createRootRouteWithContext<MyRouterContext>()({
  head: () => ({
    meta: [
      {
        charSet: 'utf-8',
      },
      {
        name: 'viewport',
        content: 'width=device-width, initial-scale=1',
      },
      {
        title: 'SEHRA',
      },
    ],
    links: [
      {
        rel: 'stylesheet',
        href: appCss,
      },
    ],
  }),
  notFoundComponent: NotFoundPage,
  shellComponent: RootDocument,
})

function NotFoundPage() {
  return (
    <main className="mx-auto flex min-h-[calc(100vh-57px)] w-full max-w-5xl items-center justify-center px-4 py-8">
      <div className="w-full max-w-md rounded-xl border bg-card p-6 shadow-sm">
        <h1 className="text-xl font-semibold">Page not found</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you requested does not exist or is no longer available.
        </p>
      </div>
    </main>
  )
}

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        <TanStackQueryProvider>
          <AuthProvider>
            <Header />
            <RouteTransitionIndicator />
            {children}
            <Toaster richColors closeButton position="top-right" />
          </AuthProvider>
          <TanStackDevtools
            config={{
              position: 'bottom-right',
            }}
            plugins={[
              {
                name: 'Tanstack Router',
                render: <TanStackRouterDevtoolsPanel />,
              },
              TanStackQueryDevtools,
            ]}
          />
        </TanStackQueryProvider>
        <Scripts />
      </body>
    </html>
  )
}

function RouteTransitionIndicator() {
  const isTransitioning = useRouterState({
    select: (state) =>
      Boolean(
        state.isTransitioning || state.isLoading || state.status === 'pending',
      ),
  })

  const [visible, setVisible] = useState(false)
  const [isFinishing, setIsFinishing] = useState(false)
  const visibleSinceRef = useRef<number | null>(null)
  const showTimerRef = useRef<number | null>(null)
  const hideTimerRef = useRef<number | null>(null)

  const minimumVisibleDuration = useMemo(() => 500, [])
  const showDelay = useMemo(() => 180, [])

  useEffect(() => {
    if (showTimerRef.current !== null) {
      window.clearTimeout(showTimerRef.current)
      showTimerRef.current = null
    }

    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current)
      hideTimerRef.current = null
    }

    if (isTransitioning) {
      if (visible) return

      showTimerRef.current = window.setTimeout(() => {
        setVisible(true)
        setIsFinishing(false)
        visibleSinceRef.current = Date.now()
      }, showDelay)
      return
    }

    if (!visible) return

    const elapsed = visibleSinceRef.current
      ? Date.now() - visibleSinceRef.current
      : minimumVisibleDuration
    const wait = Math.max(minimumVisibleDuration - elapsed, 0)

    hideTimerRef.current = window.setTimeout(() => {
      setIsFinishing(true)
      hideTimerRef.current = window.setTimeout(() => {
        setVisible(false)
        setIsFinishing(false)
        visibleSinceRef.current = null
      }, 160)
    }, wait)

    return
  }, [isTransitioning, minimumVisibleDuration, showDelay, visible])

  useEffect(() => {
    return () => {
      if (showTimerRef.current !== null) {
        window.clearTimeout(showTimerRef.current)
      }
      if (hideTimerRef.current !== null) {
        window.clearTimeout(hideTimerRef.current)
      }
    }
  }, [])

  if (!visible) return null

  return (
    <div
      aria-label="Page loading"
      role="status"
      className={
        isFinishing ? 'route-progress route-progress--done' : 'route-progress'
      }
    >
      <div className="route-progress__bar" />
    </div>
  )
}
