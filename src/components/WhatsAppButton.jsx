import { useState } from 'react'
import { createWhatsAppLink } from '../api/client'

export default function WhatsAppButton({
  className,
  wrapperClassName = '',
  ariaLabel,
  services,
  message,
  children,
}) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const openWhatsApp = async () => {
    if (loading) return

    setError('')
    setLoading(true)
    const popup = window.open('about:blank', '_blank')
    if (popup) popup.opener = null

    try {
      const payload = message === undefined ? { services } : { message }
      const { whatsapp_url: url } = await createWhatsAppLink(payload)

      if (popup) {
        popup.location.replace(url)
      } else {
        window.location.assign(url)
      }
    } catch (requestError) {
      popup?.close()
      setError(
        requestError instanceof TypeError
          ? 'No se pudo conectar con el backend. Verifica la URL y CORS.'
          : requestError instanceof Error
            ? requestError.message
            : 'No se pudo preparar el enlace de WhatsApp.',
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={`whatsapp-action ${wrapperClassName}`}>
      <button
        type="button"
        className={className}
        aria-label={ariaLabel}
        aria-busy={loading}
        disabled={loading}
        onClick={openWhatsApp}
      >
        {loading ? 'Preparando…' : children}
      </button>
      {error && (
        <p className="whatsapp-error" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
