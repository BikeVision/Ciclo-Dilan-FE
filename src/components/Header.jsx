import { useEffect, useState } from 'react'
import logo from '../assets/logo-taller-dilan.webp'
import { genericWhatsAppMessage, site } from '../data/site'
import { whatsappUrl } from '../lib/whatsapp'
import { ArrowRight, Close, Menu, WhatsApp } from './Icons'

const links = [
  ['#servicios', 'Servicios'],
  ['#taller', 'El taller'],
  ['#contacto', 'Contacto'],
]

export default function Header() {
  const [open, setOpen] = useState(false)
  const [solid, setSolid] = useState(false)
  const wa = whatsappUrl(genericWhatsAppMessage)

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 20)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!open) return undefined
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  return (
    <header className={`nav ${solid ? 'is-solid' : ''}`}>
      <div className="nav-bar glass">
        <a href="#inicio" className="nav-logo" aria-label="Taller Dilan, inicio">
          <img src={logo} alt="Taller Dilan · Mecánica de bicicletas" width="124" height="68" />
        </a>

        <nav className="nav-links" aria-label="Principal">
          {links.map(([href, label]) => (
            <a key={href} href={href} className="nav-link">
              {label}
            </a>
          ))}
        </nav>

        <a
          className="btn btn-lime btn-sm nav-cta"
          href={wa}
          target="_blank"
          rel="noopener noreferrer"
        >
          <WhatsApp size={17} /> WhatsApp
        </a>

        <button
          type="button"
          className="icon-btn nav-burger"
          onClick={() => setOpen(true)}
          aria-label="Abrir menú"
          aria-expanded={open}
          aria-controls="menu-movil"
        >
          <Menu />
        </button>
      </div>

      {open && (
        <div
          id="menu-movil"
          className="sheet"
          role="dialog"
          aria-modal="true"
          aria-label="Menú"
          onClick={() => setOpen(false)}
        >
          <div className="sheet-panel glass" onClick={(event) => event.stopPropagation()}>
            <div className="sheet-top">
              <img src={logo} alt="Taller Dilan" width="110" height="60" />
              <button
                type="button"
                className="icon-btn"
                onClick={() => setOpen(false)}
                aria-label="Cerrar menú"
              >
                <Close />
              </button>
            </div>

            <nav className="sheet-links" aria-label="Menú móvil">
              {links.map(([href, label]) => (
                <a key={href} href={href} onClick={() => setOpen(false)}>
                  {label}
                  <ArrowRight size={20} />
                </a>
              ))}
            </nav>

            <a
              className="btn btn-lime btn-block btn-lg"
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
            >
              <WhatsApp size={18} /> Escribir por WhatsApp
            </a>
            <p className="sheet-note">
              {site.address} · {site.city}
            </p>
          </div>
        </div>
      )}
    </header>
  )
}
