import { createContext, createElement, useContext, useEffect, useState } from 'react'
import { categories as localCategories, services as localServices } from '../data/services'
import { genericWhatsAppMessage as localMessage, site as localSite } from '../data/site'
import { fetchNegocio, fetchServicios, hasApi } from './client'

export const services = localServices
export const categories = localCategories
export const site = localSite
export const genericWhatsAppMessage = localMessage

const imageById = Object.fromEntries(localServices.map((service) => [service.id, service.image]))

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
let catalogRequest
const listeners = new Set()
const CatalogContext = createContext(cachedCatalog)

export function notifyCatalogUpdated() {
  version += 1
  catalogRequest = null
  for (const listener of listeners) {
    listener(version)
  }
}

function loadRemoteCatalog() {
  if (!catalogRequest) {
    catalogRequest = Promise.all([fetchServicios(), fetchNegocio()]).then(
      ([servicesResponse, siteResponse]) => {
        const next = { ...cachedCatalog }

        if (Array.isArray(servicesResponse?.services)) {
          next.services = servicesResponse.services.map((service) => ({
            ...service,
            image: resolveServiceImage(service),
          }))
          if (Array.isArray(servicesResponse.categories) && servicesResponse.categories.length) {
            next.categories = servicesResponse.categories
          }
        }

        if (siteResponse?.name) {
          next.site = {
            ...localSite,
            ...siteResponse,
            socials: Array.isArray(siteResponse.socials)
              ? siteResponse.socials.filter((social) => social.active !== false)
              : localSite.socials,
          }
        }

        cachedCatalog = next
        return next
      },
    ).catch((error) => {
      catalogRequest = null
      throw error
    })
  }

  return catalogRequest
}

export function CatalogProvider({ children }) {
  const [catalog, setCatalog] = useState(cachedCatalog)
  const [tick, setTick] = useState(version)

  useEffect(() => {
    const onUpdate = (nextVersion) => setTick(nextVersion)
    listeners.add(onUpdate)
    return () => listeners.delete(onUpdate)
  }, [])

  useEffect(() => {
    if (!hasApi) return undefined

    let active = true
    loadRemoteCatalog()
      .then((next) => {
        if (active) setCatalog(next)
      })
      .catch((error) => {
        if (active) console.error('No se pudo cargar el catálogo del backend.', error)
      })

    return () => {
      active = false
    }
  }, [tick])

  return createElement(CatalogContext.Provider, { value: catalog }, children)
}

export function useCatalog() {
  return useContext(CatalogContext)
}

export { createWhatsAppLink, fetchNegocio, fetchServicios, hasApi } from './client'
