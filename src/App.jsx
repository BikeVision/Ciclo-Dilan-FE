import './App.css'
import Contact from './components/Contact'
import Footer from './components/Footer'
import Header from './components/Header'
import Hero from './components/Hero'
import Services from './components/Services'
import Story from './components/Story'
import WhatsAppFab from './components/WhatsAppFab'

export default function App() {
  return (
    <>
      <div className="aurora" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>

      <div className="site">
        <a className="skip" href="#servicios">
          Saltar a servicios
        </a>

        <Header />

        <main>
          <Hero />
          <Services />
          <Story />
          <Contact />
        </main>

        <Footer />
        <WhatsAppFab />
      </div>
    </>
  )
}
