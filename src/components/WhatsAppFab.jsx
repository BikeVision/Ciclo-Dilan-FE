import { genericWhatsAppMessage } from '../api/catalog'
import { WhatsApp } from './Icons'
import WhatsAppButton from './WhatsAppButton'

export default function WhatsAppFab() {
  return (
    <WhatsAppButton
      className="fab glass-lime"
      wrapperClassName="whatsapp-action-fab"
      ariaLabel="¿Hablamos? Escríbenos por WhatsApp"
      message={genericWhatsAppMessage}
    >
      <WhatsApp size={24} /> <span>¿Hablamos?</span>
    </WhatsAppButton>
  )
}
