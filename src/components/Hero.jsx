import heroBike from '../assets/hero-bike.webp'
import { services } from '../data/services'
import { genericWhatsAppMessage, site } from '../data/site'
import { formatCOP, whatsappUrl } from '../lib/whatsapp'
import { ArrowRight, Clock, MapPin, WhatsApp, Wrench } from './Icons'

export default function Hero() {
  const words = site.heroTitle.trim().split(/\s+/)
  const titleStart = words.slice(0, -2).join(' ')
  const titleEnd = words.slice(-2).join(' ')

  const cheapest = services
    .filter((service) => service.active && service.price != null)
    .sort((a, b) => a.price - b.price)[0]

  return (
    <section id="inicio" className="hero">
      <div className="wrap hero-grid">
        <div className="hero-copy" data-enter>
          <p className="eyebrow">
            <span className="eyebrow-dot" aria-hidden="true" />
            Ciclo taller en Yumbo
          </p>

          <h1 className="hero-title">
            {titleStart} <span className="lime">{titleEnd}</span>
          </h1>

          <p className="hero-text">{site.heroText}</p>

          <div className="hero-actions">
            <a href="#servicios" className="btn btn-lime btn-lg">
              Ver servicios y precios <ArrowRight size={18} />
            </a>
            <a
              href={whatsappUrl(genericWhatsAppMessage)}
              className="btn btn-glass btn-lg"
              target="_blank"
              rel="noopener noreferrer"
            >
              <WhatsApp size={18} /> Escribir por WhatsApp
            </a>
          </div>

          <ul className="hero-facts">
            <li>
              <MapPin size={18} /> {site.address}, {site.city.split(',')[0]}
            </li>
            <li>
              <Clock size={18} /> {site.hours}
            </li>
            {cheapest && (
              <li>
                <Wrench size={18} /> Servicios desde {formatCOP(cheapest.price)}
              </li>
            )}
          </ul>
        </div>

        <div className="hero-visual" data-enter>
          <img
            className="hero-bike"
            src={heroBike}
            alt="Bicicleta de ruta con detalles en verde lima"
            width="1310"
            height="904"
            fetchPriority="high"
            decoding="async"
          />
          <div className="bike-hud glass">
            <span className="bike-speed">
              <b>100%</b> a mano
            </span>
            <span className="bike-hint">Reparación honesta · Yumbo</span>
          </div>
        </div>
      </div>
    </section>
  )
}
