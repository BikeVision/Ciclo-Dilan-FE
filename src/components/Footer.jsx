import logo from '../assets/logo-taller-dilan.webp'
import { useCatalog } from '../api/catalog'

const year = new Date().getFullYear()

export default function Footer() {
  const { site } = useCatalog()
  return (
    <footer className="footer">
      <div className="wrap footer-row">
        <img src={logo} alt="Taller Dilan · Mecánica de bicicletas" width="110" height="60" />
        <p>
          © {year} Taller Dilan · {site.address}, {site.city}
        </p>
        <a className="nav-link" href="#inicio">
          Volver arriba
        </a>
      </div>
    </footer>
  )
}
