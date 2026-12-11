import { useState } from 'react'
import logoTaller from '../assets/logo-taller-dilan.webp'

const ADMIN_EMAIL = 'admin@tallerdilan.co'
const ADMIN_PASS = 'tallerdilan2026'
const INVALID_CREDENTIALS_MESSAGE =
  'Las credenciales ingresadas no son válidas o están mal escritas. Verifica tu correo y contraseña e inténtalo de nuevo.'

const styles = {
  wrap: {
    minHeight: '100svh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 'clamp(24px, 4vw, 48px) var(--pad, 20px)',
  },
  card: {
    width: '100%',
    maxWidth: '440px',
    borderRadius: 'var(--r-lg, 28px)',
    padding: 'clamp(24px, 3.5vw, 36px)',
    display: 'flex',
    flexDirection: 'column',
    gap: '18px',
  },
  backLink: {
    alignSelf: 'flex-start',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    padding: 0,
    fontSize: '14px',
    fontWeight: 600,
    color: 'var(--lime)',
    background: 'transparent',
    border: 0,
    cursor: 'pointer',
  },
  logoWrap: {
    display: 'flex',
    justifyContent: 'center',
    marginTop: '2px',
  },
  logoImg: {
    width: 'min(168px, 54%)',
    height: 'auto',
    filter: 'drop-shadow(0 10px 22px rgba(0, 0, 0, 0.35))',
  },
  title: {
    margin: 0,
    fontSize: 'clamp(1.75rem, 3.2vw, 2.2rem)',
    fontWeight: 700,
    letterSpacing: '-0.03em',
    lineHeight: 1.1,
    textAlign: 'center',
    color: 'var(--cream)',
  },
  subtitle: {
    margin: '-6px 0 4px',
    fontSize: '14px',
    lineHeight: 1.5,
    color: 'var(--muted)',
    textAlign: 'center',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '14px',
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: '7px',
  },
  labelText: {
    fontSize: '13px',
    fontWeight: 600,
    color: 'var(--muted)',
  },
  input: {
    width: '100%',
    minHeight: '48px',
    padding: '0 16px',
    borderRadius: '14px',
    border: '1px solid var(--line)',
    background: 'rgba(5, 14, 11, 0.45)',
    color: 'var(--cream)',
    fontSize: '15px',
    outline: 'none',
  },
  error: {
    margin: '2px 0 0',
    padding: '12px 14px',
    borderRadius: '14px',
    fontSize: '13.5px',
    lineHeight: 1.45,
    color: '#fecaca',
    background: 'rgba(220, 38, 38, 0.16)',
    border: '1px solid rgba(248, 113, 113, 0.4)',
  },
  submitBtn: {
    marginTop: '6px',
    width: '100%',
  },
}

export default function AdminLogin({ onNavigate, onSuccess }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)

    if (
      email.trim().toLowerCase() === ADMIN_EMAIL &&
      password === ADMIN_PASS
    ) {
      onSuccess({
        token: 'local-session',
        user: {
          name: 'Dilan',
          role: 'Administrador',
          email: ADMIN_EMAIL,
        },
      })
      setLoading(false)
      return
    }

    setError(INVALID_CREDENTIALS_MESSAGE)
    setLoading(false)
  }

  return (
    <section style={styles.wrap}>
      <div className="glass" style={styles.card} data-enter="">
        <button
          type="button"
          style={styles.backLink}
          onClick={() => onNavigate('/')}
        >
          ← Volver a la página
        </button>

        <div style={styles.logoWrap}>
          <img
            src={logoTaller}
            alt="Taller Dilan · Mecánica de bicicletas"
            style={styles.logoImg}
          />
        </div>

        <h1 style={styles.title}>Panel del taller</h1>
        <p style={styles.subtitle}>
          Ingresa tu correo y contraseña para acceder al panel.
        </p>

        <form style={styles.form} onSubmit={handleSubmit}>
          <label style={styles.field}>
            <span style={styles.labelText}>Correo</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Ingresa tu correo"
              autoComplete="username"
              style={styles.input}
              required
            />
          </label>

          <label style={styles.field}>
            <span style={styles.labelText}>Contraseña</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              autoComplete="current-password"
              style={styles.input}
              required
            />
          </label>

          {error && (
            <p style={styles.error} role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="btn btn-lime btn-lg btn-block"
            style={styles.submitBtn}
            disabled={loading}
          >
            {loading ? 'Entrando...' : 'Entrar →'}
          </button>
        </form>
      </div>
    </section>
  )
}