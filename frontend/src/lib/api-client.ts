export const apiClient = async <T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> => {
  // Dynamically select the token based on the endpoint!
  let token = 'test-pi-token'
  if (endpoint.startsWith('/coordinator')) {
    token = 'test-coordinator-token'
  } else if (endpoint.startsWith('/pec')) {
    token = 'test-pec-token'
  }

  const headers = new Headers(options.headers)
  headers.set('Content-Type', 'application/json')
  headers.set('Authorization', `Bearer ${token}`)

  const response = await fetch(`/api${endpoint}`, {
    ...options,
    headers,
  })

  if (!response.ok) {
    const errorData = await response.json().catch(() => null)
    throw new Error(errorData?.message || `API error: ${response.status}`)
  }

  return response.json()
}
