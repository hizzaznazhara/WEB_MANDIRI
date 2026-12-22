export const API_URL = (import.meta.env.VITE_API_URL ?? import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000').replace(/\/$/, '')
export const API_V1 = `${API_URL}/api/v1`

export async function apiRequest(path, { token, ...options } = {}) {
  const response = await fetch(`${API_V1}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  })
  if (!response.ok) {
    const payload = await response.json().catch(() => null)
    const message = Array.isArray(payload?.message) ? payload.message.join(', ') : payload?.message
    throw new Error(message || `Permintaan gagal (${response.status}).`)
  }
  return response.status === 204 ? null : response.json()
}
