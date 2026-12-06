import { genericWhatsAppMessage } from '../api/catalog'
import { whatsappUrl } from '../lib/whatsapp'
import { WhatsApp } from './Icons'

export default function WhatsAppFab() {
  return (
    <a
      className="fab glass-lime"
      href={whatsappUrl(genericWhatsAppMessage)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="¿Hablamos? Escríbenos por WhatsApp"
    >
      <WhatsApp size={24} /> <span>¿Hablamos?</span>
    </a>
  )
}
