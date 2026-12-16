import { useCatalog } from '../api/catalog'
import { socialIcons } from '../lib/icons'
import { Clock, MapPin, Wrench } from './Icons'

export default function Contact() {
  const { site } = useCatalog()
  const mapEmbed = `https://maps.google.com/maps?q=${site.lat},${site.lng}&z=17&hl=es&output=embed`
  const directions =
    site.mapsUrl ||
    `https://www.google.com/maps/dir/?api=1&destination=${site.lat},${site.lng}`
  return (
    <section id="contacto" className="section">
      <div className="wrap contact-grid">
        <div>
          <p className="eyebrow">
            <span className="eyebrow-dot" aria-hidden="true" />
            Visítanos
          </p>
          <h2 className="h2">Visítanos en el taller</h2>
          <p className="address">{site.address}</p>
          <p className="address-city">{site.city}</p>

          <ul className="facts">
            <li className="glass">
              <Clock />
              <div>
                <span>Horario</span>
                <b>{site.hours}</b>
              </div>
            </li>
            <li className="glass">
              <Wrench />
              <div>
                <span>Atendemos</span>
                <b>Bicicletas y sillas de ruedas</b>
              </div>
            </li>
          </ul>

          <div className="contact-actions">
            <a
              className="btn btn-lime btn-lg"
              href={directions}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MapPin size={18} /> Cómo llegar
            </a>
          </div>

          {site.socials.length > 0 && (
            <div className="socials">
              {site.socials.map((social) => {
                const Icon = socialIcons[social.network]
                if (!Icon) return null
                return (
                  <a
                    key={social.id}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`social glass ${social.network}`}
                    aria-label={`${social.label}: ${social.handle}`}
                  >
                    <Icon size={20} />
                    <span>{social.label}</span>
                  </a>
                )
              })}
            </div>
          )}
        </div>

        <div className="map glass">
          <iframe
            title={`Mapa de Taller Dilan: ${site.address}, ${site.city}`}
            src={mapEmbed}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
          <a
            className="map-label glass"
            href={directions}
            target="_blank"
            rel="noopener noreferrer"
          >
            <b>Taller Dilan</b>
            <span>Cra. 13A #21-16 · Br. La Estancia, Yumbo</span>
          </a>
          <a
            className="map-open glass"
            href={directions}
            target="_blank"
            rel="noopener noreferrer"
          >
            <MapPin size={16} /> Abrir en Google Maps
          </a>
        </div>
      </div>
    </section>
  )
}
