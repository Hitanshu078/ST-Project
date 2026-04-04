export const apiClient = async <T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> => {
  const headers = new Headers(options.headers)
  if (!(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json')
  }
  // Token is now handled via HttpOnly cookies

  const response = await fetch(`/api${endpoint}`, {
    ...options,
    headers,
    credentials: 'include',
  })

  const contentType = response.headers.get('content-type') ?? ''

  if (!response.ok) {
    if (contentType.includes('application/json')) {
      const errorData = await response.json().catch(() => null)
      const message =
        typeof errorData === 'string' ? errorData : errorData?.message
      throw new Error(message || `API error: ${response.status}`)
    }

    const errorText = await response.text().catch(() => '')
    throw new Error(errorText || `API error: ${response.status}`)
  }

  if (contentType.includes('application/json')) {
    return response.json()
  }

  if (contentType.startsWith('text/')) {
    return (await response.text()) as T
  }

  const fallbackText = await response.text()
  if (!fallbackText) {
    return undefined as T
  }

  try {
    return JSON.parse(fallbackText) as T
  } catch {
    return fallbackText as T
  }
}
