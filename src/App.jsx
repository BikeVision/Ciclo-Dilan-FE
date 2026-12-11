import { useEffect, useState } from 'react'
import './App.css'
import AdminLogin from './components/AdminLogin'
import BeforeAfter from './components/BeforeAfter'
import Contact from './components/Contact'
import Footer from './components/Footer'
import Header from './components/Header'
import Hero from './components/Hero'
import Services from './components/Services'
import Story from './components/Story'
import WhatsAppFab from './components/WhatsAppFab'

const ADMIN_SESSION_KEY = 'ciclo_dilan_admin_session'

function readStoredSession() {
  try {
    const raw = sessionStorage.getItem(ADMIN_SESSION_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function AdminPlaceholder({ onLogout }) {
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

        <button
          type="button"
          onClick={onLogout}
          style={{
            marginTop: '20px',
            padding: '10px 18px',
            borderRadius: '12px',
            border: '1px solid rgba(232, 245, 238, 0.22)',
            background: 'rgba(7, 20, 15, 0.55)',
            color: '#e8f5ee',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          Cerrar sesión
        </button>
      </div>
    </section>
  )
}

export default function App() {
  const [pathname, setPathname] = useState(() => window.location.pathname)
  const [session, setSession] = useState(() => readStoredSession())

  useEffect(() => {
    const onPopState = () => setPathname(window.location.pathname)
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  function navigateTo(to) {
    if (to === window.location.pathname) return
    window.history.pushState({}, '', to)
    setPathname(to)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  useEffect(() => {
    if (pathname === '/admin' && !session) {
      navigateTo('/login')
    } else if (pathname === '/login' && session) {
      navigateTo('/admin')
    }
  }, [pathname, session])

  function handleLoginSuccess(nextSession) {
    setSession(nextSession)
    try {
      sessionStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(nextSession))
    } catch {
      // Ignora si sessionStorage no está disponible
    }
    navigateTo('/admin')
  }

  function handleLogout() {
    setSession(null)
    try {
      sessionStorage.removeItem(ADMIN_SESSION_KEY)
    } catch {
      // Ignora si sessionStorage no está disponible
    }
    navigateTo('/login')
  }

  if (pathname === '/login') {
    if (session) return null
    return (
      <AdminLogin
        onNavigate={navigateTo}
        onSuccess={handleLoginSuccess}
      />
    )
  }

  if (pathname === '/admin') {
    if (!session) return null
    return <AdminPlaceholder onLogout={handleLogout} />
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