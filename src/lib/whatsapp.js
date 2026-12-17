export const formatCOP = (value) => `$${Math.round(value).toLocaleString('es-CO')}`

// Los precios son una guía: se muestran como "Desde" salvo el aire, que es fijo.
const fixedPriceIds = new Set(['s8'])

export const hasFromPrice = (service) =>
  service.price != null && !fixedPriceIds.has(service.id)

export const priceLabel = (service) =>
  service.price == null
    ? 'A cotizar'
    : `${formatCOP(service.price)}${service.unit ? ` ${service.unit}` : ''}`

export const priceFromLabel = (service) =>
  hasFromPrice(service) ? `Desde ${priceLabel(service)}` : priceLabel(service)

export const toWhatsAppService = (service) => ({
  name: service.name,
  price: service.price,
  unit: service.unit || '',
  price_from: hasFromPrice(service),
})
