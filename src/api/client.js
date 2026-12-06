const rawBase = import.meta.env.VITE_API_URL || ''

export const apiBase = rawBase.replace(/\/+$/, '')
export const hasApi = Boolean(apiBase)

async function request(path, options = {}) {
  const response = await fetch(`${apiBase}${path}`, {
    ...options,
    headers: {
      Accept: 'application/json',
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  })

  if (!response.ok) {
    throw new Error(`API ${response.status}: ${response.statusText}`)
  }

  if (response.status === 204) return null
  return response.json()
}

export const fetchServicios = () => request('/api/servicios/')
export const fetchNegocio = () => request('/api/negocio/')
