import { useCatalog } from '../api/catalog'
import { formatCOP, listMessage, priceFromLabel, whatsappUrl } from '../lib/whatsapp'
import { Minus, WhatsApp } from './Icons'

export default function CartBar({ items, open, onToggleOpen, onRemove, onClear }) {
  const { site } = useCatalog()
  const total = items.reduce((sum, service) => sum + (service.price ?? 0), 0)
  const pending = items.some((service) => service.price == null)

  return (
    <div className={`cart glass ${open ? 'is-open' : ''}`} aria-label="Tu lista de servicios">
      {open && (
        <div className="cart-panel">
          <div className="cart-head">
            <b>Tu lista</b>
            <button type="button" className="link-btn" onClick={onClear}>
              Vaciar
            </button>
          </div>
          <ul className="cart-items">
            {items.map((service) => (
              <li key={service.id}>
                <span>{service.name}</span>
                <span className="num">{priceFromLabel(service)}</span>
                <button
                  type="button"
                  className="icon-btn sm"
                  onClick={() => onRemove(service.id)}
                  aria-label={`Quitar ${service.name}`}
                >
                  <Minus size={16} />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="cart-bar">
        <button
          type="button"
          className="cart-sum"
          onClick={onToggleOpen}
          aria-expanded={open}
          aria-label={open ? 'Ocultar lista' : 'Ver lista'}
        >
          <span className="cart-count">{items.length}</span>
          <span>
            <small>{open ? 'Ocultar lista' : 'Ver lista'}</small>
            <b className="num">
              {formatCOP(total)}
              {pending ? ' + cotización' : ''}
            </b>
          </span>
        </button>

        <a
          className="btn btn-lime"
          href={whatsappUrl(listMessage(items), site.whatsapp)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Pedir por WhatsApp"
        >
          <WhatsApp size={18} /> <span>Pedir</span>
        </a>
      </div>
    </div>
  )
}
