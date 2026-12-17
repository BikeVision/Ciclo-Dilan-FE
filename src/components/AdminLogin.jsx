import { useState } from 'react'
import { loginAdmin } from '../api/client'
import logoTaller from '../assets/logo-taller-dilan.webp'

const INPUT_BORDER_COLOR = 'rgba(255, 255, 255, 0.2)'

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
    minHeight: '44px',
    padding: '0 4px',
    fontSize: '15px',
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
    fontSize: '15.5px',
    lineHeight: 1.55,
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
    fontSize: '14.5px',
    fontWeight: 600,
    color: '#e3ece5',
  },
  input: {
    width: '100%',
    minHeight: '52px',
    padding: '0 16px',
    borderRadius: '14px',
    border: `1px solid ${INPUT_BORDER_COLOR}`,
    background: 'rgba(5, 14, 11, 0.5)',
    color: 'var(--cream)',
    fontSize: '16px',
    outline: 'none',
  },
  error: {
    margin: '2px 0 0',
    padding: '12px 14px',
    borderRadius: '14px',
    fontSize: '14.5px',
    lineHeight: 1.45,
    color: '#ffd2cc',
    background: 'rgba(224, 85, 85, 0.18)',
    border: '1px solid rgba(224, 85, 85, 0.55)',
  },
  fieldError: {
    color: '#ff8b82',
    fontSize: '13px',
    lineHeight: 1.4,
  },
  submitBtn: {
    marginTop: '6px',
    width: '100%',
  },
}

export default function AdminLogin({ onNavigate, onSuccess }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    const errors = {}
    const submittedUsername = username.trim()
    const isStandardUsername = /^[A-Za-z0-9._-]{3,40}$/.test(submittedUsername)
    const isLegacyEmail =
      submittedUsername.length <= 150 && /^[^\s@]+@[^\s@]+$/.test(submittedUsername)
    if (!submittedUsername) {
      errors.username = 'Escribe tu usuario.'
    } else if (!isStandardUsername && !isLegacyEmail) {
      errors.username =
        'Usa un usuario de 3 a 40 caracteres (letras, números, puntos, guiones o guiones bajos) o el correo de tu cuenta anterior.'
    }
    if (!password) errors.password = 'Escribe tu contraseña.'
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) return

    setLoading(true)

    try {
      const session = await loginAdmin({
        username: submittedUsername,
        password,
      })
      onSuccess(session)
    } catch (err) {
      const message =
        err instanceof TypeError
          ? 'No se pudo conectar con el servidor. Verifica tu conexión e inténtalo de nuevo.'
          : err?.message || 'No se pudo iniciar sesión. Inténtalo de nuevo.'
      setError(message)
    } finally {
      setLoading(false)
    }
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
          Ingresa tu usuario o el correo de tu cuenta anterior y tu contraseña para
          acceder al panel.
        </p>

        <form style={styles.form} onSubmit={handleSubmit} noValidate>
          <label style={styles.field}>
            <span style={styles.labelText}>Usuario o correo</span>
            <input
              type="text"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value)
                setFieldErrors((current) => ({ ...current, username: '' }))
                if (error) setError('')
              }}
              placeholder="Ej. cicloTallerD o nombre@correo.com"
              autoComplete="username"
              autoCapitalize="none"
              spellCheck="false"
              maxLength={150}
              aria-invalid={Boolean(fieldErrors.username)}
              aria-describedby={fieldErrors.username ? 'login-username-error' : undefined}
              style={{
                ...styles.input,
                borderColor: fieldErrors.username ? '#e05555' : INPUT_BORDER_COLOR,
              }}
            />
            {fieldErrors.username && (
              <span id="login-username-error" style={styles.fieldError} role="alert">
                {fieldErrors.username}
              </span>
            )}
          </label>

          <label style={styles.field}>
            <span style={styles.labelText}>Contraseña</span>
            <span style={{ position: 'relative', display: 'block' }}>
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value)
                  setFieldErrors((current) => ({ ...current, password: '' }))
                  if (error) setError('')
                }}
                placeholder="Ingresa tu contraseña"
                autoComplete="current-password"
                aria-invalid={Boolean(fieldErrors.password)}
                aria-describedby={fieldErrors.password ? 'login-password-error' : undefined}
                style={{
                  ...styles.input,
                  paddingRight: '58px',
                  borderColor: fieldErrors.password ? '#e05555' : INPUT_BORDER_COLOR,
                }}
              />
              <button
                type="button"
                aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                aria-pressed={showPassword}
                onClick={() => setShowPassword((visible) => !visible)}
                style={{
                  position: 'absolute',
                  top: 0,
                  right: '8px',
                  height: '100%',
                  minWidth: '44px',
                  border: 0,
                  background: 'transparent',
                  color: 'var(--muted)',
                  cursor: 'pointer',
                }}
              >
                <svg
                  width="21"
                  height="21"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z" />
                  <circle cx="12" cy="12" r="3" />
                  {showPassword && <path d="m4 4 16 16" />}
                </svg>
              </button>
            </span>
            {fieldErrors.password && (
              <span id="login-password-error" style={styles.fieldError} role="alert">
                {fieldErrors.password}
              </span>
            )}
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