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

export const singleServiceMessage = (service) =>
  service.price == null
    ? `Hola, me interesa el servicio de ${service.name}. Quiero comunicarme para recibir una cotización.`
    : `Hola, me interesa el servicio de ${service.name} (${priceFromLabel(service)}). Quiero comunicarme para adquirirlo.`

export const listMessage = (selected) => {
  if (selected.length === 1) return singleServiceMessage(selected[0])

  const lines = selected
    .map((service) => `• ${service.name} (${priceFromLabel(service)})`)
    .join('\n')
  const priced = selected.filter((service) => service.price != null)
  const total = priced.reduce((sum, service) => sum + (service.price ?? 0), 0)
  const pending = priced.length < selected.length ? ' más lo que esté por cotizar' : ''

  return `Hola, me interesan estos servicios:\n${lines}\nTotal aproximado: ${formatCOP(total)}${pending}. Quiero comunicarme para adquirirlos.`
}

export const waLink = (text, whatsappNumber) =>
  `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`

export const whatsappUrl = (text, whatsappNumber) =>
  waLink(text, whatsappNumber)
