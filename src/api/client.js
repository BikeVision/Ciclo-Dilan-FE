const rawBase = import.meta.env.VITE_API_URL || ''

export const apiBase = rawBase.replace(/\/+$/, '')
export const hasApi = Boolean(apiBase)

async function request(path, options = {}) {
  if (!hasApi) {
    const err = new Error('El servidor no está configurado en este entorno.')
    err.status = 0
    throw err
  }

  const { token, headers, ...fetchOptions } = options
  const isFormData = typeof FormData !== 'undefined' && fetchOptions.body instanceof FormData
  const response = await fetch(`${apiBase}${path}`, {
    ...fetchOptions,
    headers: {
      Accept: 'application/json',
      ...(fetchOptions.body && !isFormData ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
  })

  let data = null
  if (response.status !== 204) {
    try {
      data = await response.json()
    } catch {
      if (response.ok) throw new Error('El servidor devolvió una respuesta inválida.')
    }
  }

  if (!response.ok) {
    const message = data?.error || data?.detail || `La API respondió con un error (${response.status}).`
    const err = new Error(message)
    err.status = response.status
    throw err
  }

  return data
}

export const fetchServicios = () => request('/api/servicios/')
export const fetchNegocio = () => request('/api/negocio/')

export const loginAdmin = ({ username, password }) =>
  request('/api/auth/login/', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  })

export const fetchAdminSession = (token) =>
  request('/api/auth/me/', { token })

export const logoutAdmin = (token) =>
  request('/api/auth/logout/', {
    method: 'POST',
    token,
  })

export const updateAdminProfile = (token, data) =>
  request('/api/auth/profile/', {
    method: 'PUT',
    token,
    body: JSON.stringify(data),
  })

export const changeAdminPassword = (token, data) =>
  request('/api/auth/change-password/', {
    method: 'POST',
    token,
    body: JSON.stringify(data),
  })

export const fetchAdminServices = (token) =>
  request('/api/admin/servicios/', { token })

export const uploadAdminServiceImage = (token, id, file) => {
  const formData = new FormData()
  formData.append('image', file)
  return request(`/api/admin/servicios/${encodeURIComponent(id)}/imagen/`, {
    method: 'POST',
    token,
    body: formData,
  })
}

export const createAdminService = (token, data) =>
  request('/api/admin/servicios/', {
    method: 'POST',
    token,
    body: JSON.stringify(data),
  })

export const updateAdminService = (token, id, data) =>
  request(`/api/admin/servicios/${encodeURIComponent(id)}/`, {
    method: 'PATCH',
    token,
    body: JSON.stringify(data),
  })

export const deleteAdminService = (token, id) =>
  request(`/api/admin/servicios/${encodeURIComponent(id)}/`, {
    method: 'DELETE',
    token,
  })

export const fetchAdminSite = (token) =>
  request('/api/admin/negocio/', { token })

export const updateAdminSite = (token, data) =>
  request('/api/admin/negocio/', {
    method: 'PUT',
    token,
    body: JSON.stringify(data),
  })

export const fetchAdminMovements = (token, params = {}) => {
  const query = new URLSearchParams()
  if (params.from) query.set('from', params.from)
  if (params.to) query.set('to', params.to)
  if (params.type && params.type !== 'all') query.set('type', params.type)
  if (params.q) query.set('q', params.q)
  const qs = query.toString()
  return request(`/api/admin/movimientos/${qs ? `?${qs}` : ''}`, { token })
}

export const createAdminMovement = (token, data) =>
  request('/api/admin/movimientos/', {
    method: 'POST',
    token,
    body: JSON.stringify(data),
  })

export const deleteAdminMovement = (token, id) =>
  request(`/api/admin/movimientos/${encodeURIComponent(id)}/`, {
    method: 'DELETE',
    token,
  })

export const fetchFinanceSummary = (token, days = 30) =>
  request(`/api/admin/finanzas/resumen/?days=${days}`, { token })

export const createWhatsAppLink = (payload) => {
  if (!hasApi) {
    const err = new Error('El backend no está configurado. Define VITE_API_URL.')
    err.status = 0
    throw err
  }

  return request('/api/whatsapp/link/', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}
