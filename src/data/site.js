const FALLBACK_WHATSAPP = '573004567890'

const whatsappNumber = (import.meta.env.VITE_WHATSAPP_NUMBER || FALLBACK_WHATSAPP).replace(/\D/g, '')

export const site = {
  name: 'Taller Dilan',
  tagline: 'Mecánica de bicicletas',
  heroTitle: 'Ponemos tus ruedas en marcha',
  heroText:
    'Taller de mecánica de bicicletas y sillas de ruedas en Yumbo. Diagnóstico honesto, precios claros desde el comienzo y pedido directo por WhatsApp.',
  story:
    'Soy Dilan, mecánico y emprendedor. Este taller nació para ayudar a mi comunidad a moverse con seguridad e independencia. Trabajo cada bicicleta y silla de ruedas como si fuera propia: escucho, diagnostico y explico antes de reparar.',
  address: 'Carrera 13 A #21-16',
  city: 'Yumbo, Valle del Cauca',
  phone: '+57 300 456 7890',
  whatsapp: whatsappNumber,
  hours: 'Lun–Sáb · 8:00 a. m. – 6:00 p. m.',
  mapsUrl: 'https://maps.app.goo.gl/j713bYzFsqvSjz2z9',
  lat: 3.5726633,
  lng: -76.4798847,
  socials: [
    {
      id: 'tt',
      network: 'tiktok',
      label: 'TikTok',
      handle: '@darwin.angulo93',
      url: 'https://www.tiktok.com/@darwin.angulo93',
    },
    {
      id: 'fb',
      network: 'facebook',
      label: 'Facebook',
      handle: 'ciclotallerdilan',
      url: 'https://www.facebook.com/ciclotallerdilan/',
    },
  ],
}

export const genericWhatsAppMessage = 'Hola, quiero información sobre los servicios del taller.'
