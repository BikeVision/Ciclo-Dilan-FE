import { useEffect } from 'react'
import { priceFromLabel } from '../lib/whatsapp'
import { Close } from './Icons'

export default function Lightbox({ service, onClose }) {
  useEffect(() => {
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [onClose])

  return (
    <div
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={service.name}
      onClick={onClose}
    >
      <div className="lb-inner glass" onClick={(event) => event.stopPropagation()}>
        <img src={service.image} alt={`${service.name}, ${priceFromLabel(service)}`} />
        <div className="lb-bar">
          <div>
            <b>{service.name}</b>
            <span className="num lime">{priceFromLabel(service)}</span>
          </div>
        </div>
        <button type="button" className="icon-btn lb-close" onClick={onClose} aria-label="Cerrar" autoFocus>
          <Close />
        </button>
      </div>
    </div>
  )
}
