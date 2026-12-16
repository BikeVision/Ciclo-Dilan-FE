import { useCatalog } from '../api/catalog'
import { hasFromPrice, priceFromLabel, priceLabel, singleServiceMessage, whatsappUrl } from '../lib/whatsapp'
import { categoryIcons } from '../lib/icons'
import { Check, Plus, WhatsApp } from './Icons'

export default function ServiceCard({ service, selected, onToggle, onOpen }) {
  const { site } = useCatalog()
  const CategoryIcon = categoryIcons[service.category]

  return (
    <li className={`card-svc glass ${selected ? 'is-on' : ''}`}>
      <button
        type="button"
        className="svc-media"
        onClick={onOpen}
        aria-label={`Ver imagen de ${service.name}`}
      >
        <img
          src={service.image}
          alt={`${service.name}, ${priceFromLabel(service)}`}
          loading="lazy"
          decoding="async"
          width="900"
          height="1125"
        />
        {selected && (
          <span className="svc-badge">
            <Check size={14} /> En tu lista
          </span>
        )}
      </button>

      <div className="svc-body">
        <div className="svc-row">
          <div>
            <h3 className="svc-name">{service.name}</h3>
            <span className="svc-cat">
              <CategoryIcon size={14} /> {service.category}
            </span>
          </div>
          <span className={`svc-price ${service.price == null ? 'quote' : ''}`}>
            {hasFromPrice(service) && <small className="price-from">Desde </small>}
            {priceLabel(service)}
          </span>
        </div>

        <div className="svc-actions">
          <button
            type="button"
            className={`btn btn-sm ${selected ? 'btn-on' : 'btn-glass'}`}
            onClick={onToggle}
            aria-pressed={selected}
            aria-label={
              selected
                ? `Quitar ${service.name} de la lista`
                : `Agregar ${service.name} a mi lista`
            }
          >
            {selected ? <Check size={16} /> : <Plus size={16} />}{' '}
            {selected ? 'En mi lista' : 'Me interesa'}
          </button>
          <a
            className="btn btn-sm btn-lime"
            href={whatsappUrl(singleServiceMessage(service), site.whatsapp)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Pedir ${service.name} por WhatsApp`}
          >
            <WhatsApp size={16} /> Pedir
          </a>
        </div>
      </div>
    </li>
  )
}
