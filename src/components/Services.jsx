import { useEffect, useRef, useState } from 'react'
import { useCatalog } from '../api/catalog'
import CartBar from './CartBar'
import Lightbox from './Lightbox'
import ServiceCard from './ServiceCard'

export default function Services() {
  const { categories, services } = useCatalog()
  const activeServices = services.filter((service) => service.active)
  const availableCategories = categories.filter((category) =>
    activeServices.some((service) => service.category === category),
  )

  const [filter, setFilter] = useState('Todos')
  const [selected, setSelected] = useState([])
  const [cartOpen, setCartOpen] = useState(false)
  const [lightbox, setLightbox] = useState(null)
  const tabsRef = useRef(null)
  const indicatorRef = useRef(null)

  const visible =
    filter === 'Todos'
      ? activeServices
      : activeServices.filter((service) => service.category === filter)

  const items = activeServices.filter((service) => selected.includes(service.id))
  const hasItems = items.length > 0

  const toggle = (id) =>
    setSelected((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    )

  useEffect(() => {
    document.body.classList.toggle('has-cart', hasItems)
    return () => document.body.classList.remove('has-cart')
  }, [hasItems])

  useEffect(() => {
    const update = () => {
      const current = tabsRef.current?.querySelector('[aria-selected="true"]')
      const indicator = indicatorRef.current
      if (!current || !indicator) return
      indicator.style.width = `${current.offsetWidth}px`
      indicator.style.transform = `translateX(${current.offsetLeft}px)`
    }

    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [filter, availableCategories.length])

  return (
    <section id="servicios" className="section">
      <div className="wrap">
        <div className="sec-head">
          <h2 className="h2">Servicios y precios</h2>
          <p className="lead">
            Precios claros desde el comienzo. Pide un servicio directo por WhatsApp o arma tu
            lista y envíala completa.
          </p>
        </div>

        <div className="tabs glass" ref={tabsRef} role="tablist" aria-label="Filtrar servicios">
          <span
            ref={indicatorRef}
            className="tab-ind"
            aria-hidden="true"
          />
          {['Todos', ...availableCategories].map((category) => (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={filter === category}
              className="tab"
              onClick={() => setFilter(category)}
            >
              {category}
            </button>
          ))}
        </div>

        <ul className="svc-grid">
          {visible.map((service) => (
            <ServiceCard
              key={service.id}
              service={service}
              selected={selected.includes(service.id)}
              onToggle={() => toggle(service.id)}
              onOpen={() => setLightbox(service)}
            />
          ))}
        </ul>
      </div>

      {hasItems && (
        <CartBar
          items={items}
          open={cartOpen}
          onToggleOpen={() => setCartOpen((open) => !open)}
          onRemove={toggle}
          onClear={() => setSelected([])}
        />
      )}

      {lightbox && <Lightbox service={lightbox} onClose={() => setLightbox(null)} />}
    </section>
  )
}
