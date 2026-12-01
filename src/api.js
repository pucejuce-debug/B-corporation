const API_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/+$/, '')

export async function api(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  })

  if (!response.ok) {
    let message = `Ошибка запроса (${response.status})`
    try {
      const body = await response.json()
      message = Object.entries(body)
        .map(([key, value]) => `${key === 'detail' ? '' : `${key}: `}${Array.isArray(value) ? value.join(', ') : value}`)
        .join('. ') || message
    } catch {
      // Some server errors do not include a JSON response body.
    }
    throw new Error(message)
  }

  if (response.status === 204) return null
  return response.json()
}

export function listOf(data) {
  if (Array.isArray(data)) return data
  if (Array.isArray(data?.results)) return data.results
  return []
}
