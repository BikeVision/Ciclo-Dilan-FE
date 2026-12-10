import { useEffect, useState } from 'react'
import './App.css'
import BeforeAfter from './components/BeforeAfter'
import Contact from './components/Contact'
import Footer from './components/Footer'
import Header from './components/Header'
import Hero from './components/Hero'
import Services from './components/Services'
import Story from './components/Story'
import WhatsAppFab from './components/WhatsAppFab'

function AdminPlaceholder() {
  return (
    <section
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
        background:
          'radial-gradient(circle at top, #1b4332 0%, #0d241b 60%, #07140f 100%)',
        color: '#e8f5ee',
      }}
    >
      <div
        className="glass"
        style={{
          maxWidth: '520px',
          width: '100%',
          padding: '36px 28px',
          borderRadius: '24px',
          textAlign: 'center',
          background: 'rgba(16, 42, 31, 0.72)',
          border: '1px solid rgba(163, 230, 53, 0.22)',
        }}
      >
        <p
          style={{
            margin: 0,
            fontSize: '1.35rem',
            fontWeight: 600,
            color: '#d9f99d',
          }}
        >
          aquí será el panel del administrador
        </p>
      </div>
    </section>
  )
}

export default function App() {
  const [pathname, setPathname] = useState(() => window.location.pathname)

  useEffect(() => {
    const onPopState = () => setPathname(window.location.pathname)
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  if (pathname === '/login') {
    return <AdminPlaceholder />
  }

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
          <BeforeAfter />
          <Contact />
        </main>

        <Footer />
        <WhatsAppFab />
      </div>
    </>
  )
}