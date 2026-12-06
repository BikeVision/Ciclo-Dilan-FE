import logo from '../assets/logo-taller-dilan.webp'
import { genericWhatsAppMessage, site } from '../data/site'
import { whatsappUrl } from '../lib/whatsapp'
import { WhatsApp, Wheelchair, Wrench } from './Icons'

const steps = [
  ['Nos escribes', 'Por WhatsApp o en el taller. Cuéntanos qué le pasa a tu bici o silla.'],
  ['Diagnóstico', 'Revisamos y te decimos qué necesita y cuánto cuesta antes de tocar nada.'],
  ['Reparación', 'Trabajamos con repuestos adecuados y te avisamos al terminar.'],
  ['Lista para rodar', 'La pruebas con nosotros y sales andando.'],
]

export default function Story() {
  return (
    <section id="taller" className="section">
      <div className="wrap story-grid">
        <div className="story-panel glass">
          <div className="story-emblem">
            <img src={logo} alt="Taller Dilan · Mecánica de bicicletas" width="300" height="164" />
          </div>
          <ul className="story-stats">
            <li>
              <b>+10</b>
              <span>años arreglando bicicletas</span>
            </li>
            <li>
              <b>
                <Wheelchair size={30} />
              </b>
              <span>También sillas de ruedas</span>
            </li>
            <li>
              <b>
                <Wrench size={28} />
              </b>
              <span>Precio claro antes de empezar</span>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="h2">Un taller hecho a mano en Yumbo</h2>
          <p className="story-text">{site.story}</p>
          <p className="story-sign">Dilan, mecánico del taller · más de 10 años haciendo rodar historias</p>

          <ol className="steps">
            {steps.map(([title, text], index) => (
              <li className="glass" key={title}>
                <span className="step-n">{index + 1}</span>
                <div>
                  <b>{title}</b>
                  <p>{text}</p>
                </div>
              </li>
            ))}
          </ol>

          <a
            className="btn btn-lime btn-lg"
            href={whatsappUrl(genericWhatsAppMessage)}
            target="_blank"
            rel="noopener noreferrer"
          >
            <WhatsApp size={18} /> Contarle a Dilan qué necesitas
          </a>
        </div>
      </div>
    </section>
  )
}
