export interface ApiRequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  body?: Record<string, unknown> | undefined
  query?: Record<string, unknown> | undefined
}

/**
 * Every product call goes through the Nuxt server proxy at `/api/v1/**`, which
 * is the only place the Sanctum bearer token exists.
 */
export function useApi() {
  const fetcher = useRequestFetch()

  function request<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
    return fetcher<T>(`/api/v1/${path.replace(/^\/+/, '')}`, {
      method: options.method ?? 'GET',
      body: options.body,
      query: options.query
    }) as Promise<T>
  }

  return {
    request,
    get: <T>(path: string, query?: Record<string, unknown>) => request<T>(path, { query }),
    post: <T>(path: string, body?: Record<string, unknown>) => request<T>(path, { method: 'POST', body }),
    put: <T>(path: string, body?: Record<string, unknown>) => request<T>(path, { method: 'PUT', body }),
    patch: <T>(path: string, body?: Record<string, unknown>) => request<T>(path, { method: 'PATCH', body }),
    destroy: <T>(path: string) => request<T>(path, { method: 'DELETE' })
  }
}
