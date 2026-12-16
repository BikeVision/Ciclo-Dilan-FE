import {
  Brake,
  Facebook,
  Globe,
  Instagram,
  TikTok,
  Wheel,
  Wheelchair,
  Wrench,
  XSocial,
  YouTube,
} from '../components/Icons'

export const categoryIcons = {
  Mantenimiento: Wrench,
  'Llantas y rines': Wheel,
  'Frenos y cambios': Brake,
  'Sillas de ruedas': Wheelchair,
}

export const SOCIAL_NETWORKS = [
  { value: 'tiktok', label: 'TikTok' },
  { value: 'facebook', label: 'Facebook' },
  { value: 'instagram', label: 'Instagram' },
  { value: 'x', label: 'X' },
  { value: 'youtube', label: 'YouTube' },
]

export const socialIcons = {
  tiktok: TikTok,
  facebook: Facebook,
  instagram: Instagram,
  x: XSocial,
  youtube: YouTube,
}

export const getSocialIcon = (network) => socialIcons[network] || Globe
