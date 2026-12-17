import { useEffect, useState } from 'react'
import { fetchAdminSession, hasApi, logoutAdmin } from './api/client'
import { CatalogProvider } from './api/catalog'
import './App.css'
import AdminLogin from './components/AdminLogin'
import AdminPanel from './components/AdminPanel'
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
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!parsed?.token || parsed.token === 'local-session') return null
    return parsed
  } catch {
    return null
  }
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
    if (!hasApi || !session?.token) return

    let active = true
    fetchAdminSession(session.token)
      .then((data) => {
        if (!active || !data?.user) return
        setSession((prev) => (prev ? { ...prev, user: data.user } : prev))
      })
      .catch((err) => {
        if (!active || err?.status !== 401) return
        setSession(null)
        try {
          sessionStorage.removeItem(ADMIN_SESSION_KEY)
        } catch {
          // Ignora si sessionStorage no está disponible
        }
      })

    return () => {
      active = false
    }
  }, [session?.token])

  const effectivePathname =
    pathname === '/admin' && !session
      ? '/login'
      : pathname === '/login' && session
        ? '/admin'
        : pathname

  useEffect(() => {
    if (pathname !== effectivePathname) {
      window.history.replaceState({}, '', effectivePathname)
    }
  }, [effectivePathname, pathname])

  function handleLoginSuccess(nextSession) {
    setSession(nextSession)
    try {
      sessionStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(nextSession))
    } catch {
      // Ignora si sessionStorage no está disponible
    }
    navigateTo('/admin')
  }

  function handleSessionUpdate(nextSession) {
    setSession(nextSession)
    try {
      sessionStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(nextSession))
    } catch {
      // Ignora si sessionStorage no está disponible
    }
  }

  function handleLogout() {
    if (hasApi && session?.token) {
      logoutAdmin(session.token).catch(() => {})
    }
    setSession(null)
    try {
      sessionStorage.removeItem(ADMIN_SESSION_KEY)
    } catch {
      // Ignora si sessionStorage no está disponible
    }
    navigateTo('/login')
  }

  if (effectivePathname === '/login') {
    if (session) return null
    return (
      <AdminLogin
        onNavigate={navigateTo}
        onSuccess={handleLoginSuccess}
      />
    )
  }

  if (effectivePathname === '/admin') {
    if (!session) return null
    return (
      <AdminPanel
        session={session}
        onNavigate={navigateTo}
        onLogout={handleLogout}
        onSessionUpdate={handleSessionUpdate}
      />
    )
  }

  return (
    <CatalogProvider>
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
    </CatalogProvider>
  )
}