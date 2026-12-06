// Puente local mientras Ciclo-Dilan-BE no esté disponible.
// Cuando el backend exponga GET /api/servicios/ y GET /api/negocio/,
// este archivo será el único punto que cambie para consumir la API.
// Las funciones HTTP ya están listas en ./client.js.
import { categories as localCategories, services as localServices } from '../data/services'
import { genericWhatsAppMessage as localMessage, site as localSite } from '../data/site'

export const services = localServices
export const categories = localCategories
export const site = localSite
export const genericWhatsAppMessage = localMessage

export { fetchNegocio, fetchServicios, hasApi } from './client'
