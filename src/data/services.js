import s1 from '../assets/services/s1.webp'
import s2 from '../assets/services/s2.webp'
import s3 from '../assets/services/s3.webp'
import s4 from '../assets/services/s4.webp'
import s5 from '../assets/services/s5.webp'
import s6 from '../assets/services/s6.webp'
import s7 from '../assets/services/s7.webp'
import s8 from '../assets/services/s8.webp'
import s9 from '../assets/services/s9.webp'
import s10 from '../assets/services/s10.webp'
import s11 from '../assets/services/s11.webp'
import s12 from '../assets/services/s12.webp'
import s13 from '../assets/services/s13.webp'
import s14 from '../assets/services/s14.webp'

export const categories = [
  'Mantenimiento',
  'Llantas y rines',
  'Frenos y cambios',
  'Sillas de ruedas',
]

const images = { s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11, s12, s13, s14 }

const list = [
  { id: 's1', name: 'Mantenimiento preventivo', category: 'Mantenimiento', price: 20000 },
  { id: 's2', name: 'Mantenimiento correctivo', category: 'Mantenimiento', price: 80000 },
  { id: 's11', name: 'Aceitada de cadena', category: 'Mantenimiento', price: 10000 },
  { id: 's3', name: 'Despinchada', category: 'Llantas y rines', price: 5000 },
  { id: 's4', name: 'Covalada de rin', category: 'Llantas y rines', price: 10000 },
  { id: 's5', name: 'Enradiada de rin', category: 'Llantas y rines', price: 25000 },
  { id: 's10', name: 'Instalar neumático o llanta', category: 'Llantas y rines', price: 5000 },
  { id: 's8', name: 'Aire por llanta', category: 'Llantas y rines', price: 1000 },
  { id: 's6', name: 'Ajuste de frenos mecánicos', category: 'Frenos y cambios', price: 10000 },
  { id: 's12', name: 'Purga de freno hidráulico', category: 'Frenos y cambios', price: 30000, unit: 'c/u' },
  { id: 's7', name: 'Cambio de guaya', category: 'Frenos y cambios', price: 5000 },
  { id: 's9', name: 'Ajuste de cambios', category: 'Frenos y cambios', price: 10000 },
  { id: 's13', name: 'Mantenimiento de silla de ruedas', category: 'Sillas de ruedas', price: null },
  { id: 's14', name: 'Reparación de silla de ruedas', category: 'Sillas de ruedas', price: null },
]

export const services = list.map((service) => ({
  ...service,
  image: images[service.id],
  active: true,
}))
