import antes from '../assets/galeria/bici-antes.webp'
import despues from '../assets/galeria/bici-despues.webp'

export default function BeforeAfter() {
  return (
    <section id="galeria" className="section">
      <div className="wrap">
        <div className="sec-head">
          <p className="eyebrow">
            <span className="eyebrow-dot" aria-hidden="true" />
            Galería
          </p>
          <h2 className="h2">Antes y después</h2>
          <p className="lead">
            Un cambio de look completo para esta todoterreno de barra caída. Entró opaca y
            desajustada; salió del Taller Dilan con pintura nueva y lista para volver a la calle.
          </p>
        </div>

        <div className="ba-grid">
          <figure className="ba-item glass">
            <figcaption className="ba-tag">Antes</figcaption>
            <img
              src={antes}
              alt="Bicicleta todoterreno desgastada antes del cambio de look en Taller Dilan"
              loading="lazy"
              decoding="async"
              width="1200"
              height="900"
            />
          </figure>

          <figure className="ba-item is-after glass">
            <figcaption className="ba-tag">Después</figcaption>
            <img
              src={despues}
              alt="La misma bicicleta todoterreno restaurada con pintura nueva en Taller Dilan"
              loading="lazy"
              decoding="async"
              width="1200"
              height="900"
            />
          </figure>
        </div>
      </div>
    </section>
  )
}
