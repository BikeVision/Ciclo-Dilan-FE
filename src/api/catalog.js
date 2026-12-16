import { useEffect, useState } from 'react'
import { categories as localCategories, services as localServices } from '../data/services'
import { genericWhatsAppMessage as localMessage, site as localSite } from '../data/site'
import { fetchNegocio, fetchServicios, hasApi } from './client'

export const services = localServices
export const categories = localCategories
export const site = localSite
export const genericWhatsAppMessage = localMessage

const imageById = Object.fromEntries(localServices.map((s) => [s.id, s.image]))

export function resolveServiceImage(service) {
  if (!service) return localServices[0]?.image || ''
  if (service.image && /^(https?:|data:|\/|assets\/)/.test(service.image)) {
    return service.image
  }
  return imageById[service.image] || imageById[service.id] || localServices[0]?.image || ''
}

let cachedCatalog = {
  services: localServices,
  categories: localCategories,
  site: localSite,
}
let version = 0
const listeners = new Set()

export function notifyCatalogUpdated() {
  version += 1
  for (const listener of listeners) {
    listener(version)
  }
}

async function loadRemoteCatalog() {
  const [servicesRes, siteRes] = await Promise.allSettled([
    fetchServicios(),
    fetchNegocio(),
  ])

  const next = { ...cachedCatalog }

  if (servicesRes.status === 'fulfilled' && Array.isArray(servicesRes.value?.services)) {
    next.services = servicesRes.value.services.map((s) => ({
      ...s,
      image: resolveServiceImage(s),
    }))
    if (Array.isArray(servicesRes.value?.categories) && servicesRes.value.categories.length) {
      next.categories = servicesRes.value.categories
    }
  }

  if (siteRes.status === 'fulfilled' && siteRes.value?.name) {
    next.site = {
      ...localSite,
      ...siteRes.value,
      socials: Array.isArray(siteRes.value.socials)
        ? siteRes.value.socials.filter((s) => s.active !== false)
        : localSite.socials,
    }
  }

  cachedCatalog = next
  return next
}

export function useCatalog() {
  const [catalog, setCatalog] = useState(cachedCatalog)
  const [tick, setTick] = useState(version)

  useEffect(() => {
    const onUpdate = (nextVersion) => setTick(nextVersion)
    listeners.add(onUpdate)
    return () => listeners.delete(onUpdate)
  }, [])

  useEffect(() => {
    if (!hasApi) return
    let active = true
    loadRemoteCatalog().then((next) => {
      if (active) setCatalog(next)
    })
    return () => {
      active = false
    }
  }, [tick])

  return catalog
}

export { fetchNegocio, fetchServicios, hasApi } from './client'
