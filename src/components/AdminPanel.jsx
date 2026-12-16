import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  categories as initialCategories,
  notifyCatalogUpdated,
  resolveServiceImage,
  services as initialServices,
  site as initialSite,
} from '../api/catalog'
import {
  changeAdminPassword,
  createAdminMovement,
  createAdminService,
  deleteAdminMovement,
  deleteAdminService,
  fetchAdminMovements,
  fetchAdminServices,
  fetchAdminSite,
  fetchFinanceSummary,
  hasApi,
  updateAdminProfile,
  updateAdminService,
  updateAdminSite,
} from '../api/client'
import logoTaller from '../assets/logo-taller-dilan.webp'
import '../styles/admin.css'
import { ArrowRight, Close, Facebook, Plus, TikTok } from './Icons'

const TABS = [
  { id: 'resumen', label: 'Resumen' },
  { id: 'servicios', label: 'Servicios' },
  { id: 'contenido', label: 'Contenido' },
  { id: 'finanzas', label: 'Finanzas' },
  { id: 'cuenta', label: 'Cuenta' },
]

function todayIso() {
  return new Date().toISOString().slice(0, 10)
}

function SidebarNavIcon({ tabId }) {
  switch (tabId) {
    case 'resumen':
      return (
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 10.5 12 3l9 7.5" />
          <path d="M5.5 9.5V20h13V9.5" />
        </svg>
      )
    case 'servicios':
      return (
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M20.59 13.41 11 3H4v7l9.59 9.59a2 2 0 0 0 2.82 0l4.18-4.18a2 2 0 0 0 0-2.82Z" />
          <circle cx="7.5" cy="7.5" r="1.2" fill="currentColor" stroke="none" />
        </svg>
      )
    case 'contenido':
      return (
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="4" y="3" width="16" height="18" rx="2.5" />
          <path d="M8 8h8M8 12h8M8 16h5" />
        </svg>
      )
    case 'finanzas':
      return (
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 3v18" />
          <path d="M16 7.5c0-1.7-1.8-3-4-3s-4 1.3-4 3 1.8 2.6 4 3 4 1.3 4 3-1.8 3-4 3-4-1.3-4-3" />
        </svg>
      )
    case 'cuenta':
    default:
      return (
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="8" r="3.8" />
          <path d="M5 20a7 7 0 0 1 14 0" />
        </svg>
      )
  }
}

function ExternalPageIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
      <path d="M15 3h6v6" />
      <path d="M10 14 21 3" />
    </svg>
  )
}

function LogoutIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M10 17l5-5-5-5" />
      <path d="M15 12H3" />
      <path d="M12 4h6a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-6" />
    </svg>
  )
}

function formatCop(amount) {
  return `$${Math.round(Number(amount) || 0).toLocaleString('es-CO').replace(/,/g, '.')}`
}

function formatServicePrice(service) {
  if (service.price === null || service.price === undefined || service.price === '') {
    return 'A cotizar'
  }
  const base = formatCop(service.price)
  const prefix = service.priceFrom ? 'Desde ' : ''
  const suffix = service.unit ? ` ${service.unit}` : ''
  return `${prefix}${base}${suffix}`
}

export default function AdminPanel({ session, onNavigate, onLogout, onSessionUpdate }) {
  const token = session?.token || ''
  const [activeTab, setActiveTab] = useState('resumen')
  const [rangeDays, setRangeDays] = useState(30)
  const [statusMsg, setStatusMsg] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const [loading, setLoading] = useState(Boolean(hasApi && token))
  const [confirmDeleteKey, setConfirmDeleteKey] = useState(null)

  const [categories, setCategories] = useState(initialCategories)
  const [servicesList, setServicesList] = useState(initialServices)
  const [serviceSearch, setServiceSearch] = useState('')
  const [editingService, setEditingService] = useState(null)

  const [siteForm, setSiteForm] = useState(initialSite)

  const [movements, setMovements] = useState([])
  const [summaryData, setSummaryData] = useState({
    summary: { income: 0, expense: 0, utility: 0, margin: 0, incomeCount: 0, expenseCount: 0 },
    topServices: [],
    chartDays: [],
  })

  const [txType, setTxType] = useState('income')
  const [txServiceId, setTxServiceId] = useState('')
  const [txAmount, setTxAmount] = useState('')
  const [txDate, setTxDate] = useState(() => todayIso())
  const [txDesc, setTxDesc] = useState('')
  const [filterFrom, setFilterFrom] = useState('')
  const [filterTo, setFilterTo] = useState('')
  const [filterType, setFilterType] = useState('all')
  const [filterQuery, setFilterQuery] = useState('')

  const sessionProfile = {
    name: session?.user?.name || 'Administrador',
    email: session?.user?.email || '',
    role: session?.user?.role || 'Administrador',
  }
  const profileKey = JSON.stringify(sessionProfile)
  const [profileDraft, setProfileDraft] = useState(null)
  const profile =
    profileDraft?.key === profileKey ? profileDraft.value : sessionProfile

  function setProfile(nextProfile) {
    setProfileDraft((currentDraft) => ({
      key: profileKey,
      value:
        typeof nextProfile === 'function'
          ? nextProfile(
              currentDraft?.key === profileKey
                ? currentDraft.value
                : sessionProfile
            )
          : nextProfile,
    }))
  }
  const [currentPass, setCurrentPass] = useState('')
  const [newPass, setNewPass] = useState('')
  const [repeatPass, setRepeatPass] = useState('')

  const handleApiError = useCallback(
    (err, fallback = 'Ocurrió un error al comunicarse con el servidor.') => {
      if (err?.status === 401) {
        onLogout()
        return
      }
      setStatusMsg('')
      setErrorMsg(err?.message || fallback)
    },
    [onLogout]
  )

  const loadFinanceSummary = useCallback(
    async (days) => {
      if (!hasApi || !token) return
      try {
        const data = await fetchFinanceSummary(token, days)
        setSummaryData({
          summary: data.summary || {
            income: 0,
            expense: 0,
            utility: 0,
            margin: 0,
            incomeCount: 0,
            expenseCount: 0,
          },
          topServices: Array.isArray(data.topServices) ? data.topServices : [],
          chartDays: Array.isArray(data.chartDays) ? data.chartDays : [],
        })
      } catch (err) {
        handleApiError(err, 'No se pudo cargar el resumen financiero.')
      }
    },
    [handleApiError, token]
  )

  const loadAllAdminData = useCallback(async () => {
    if (!hasApi || !token) return
    try {
      const [servicesRes, siteRes, movementsRes] = await Promise.all([
        fetchAdminServices(token),
        fetchAdminSite(token),
        fetchAdminMovements(token),
      ])

      if (Array.isArray(servicesRes?.categories) && servicesRes.categories.length) {
        setCategories(servicesRes.categories)
      }
      if (Array.isArray(servicesRes?.services)) {
        setServicesList(
          servicesRes.services.map((s) => ({ ...s, image: resolveServiceImage(s) }))
        )
      }
      if (siteRes) {
        setSiteForm(siteRes)
      }
      if (Array.isArray(movementsRes?.movements)) {
        setMovements(movementsRes.movements)
      }
      await loadFinanceSummary(30)
    } catch (err) {
      handleApiError(err, 'No se pudieron cargar los datos del panel.')
    } finally {
      setLoading(false)
    }
  }, [handleApiError, loadFinanceSummary, token])

  useEffect(() => {
    let active = true
    Promise.resolve().then(() => {
      if (active) return loadAllAdminData()
    })
    return () => {
      active = false
    }
  }, [loadAllAdminData])

  const filteredMovements = useMemo(() => {
    return movements.filter((item) => {
      if (filterFrom && item.date < filterFrom) return false
      if (filterTo && item.date > filterTo) return false
      if (filterType !== 'all' && item.type !== filterType) return false
      if (
        filterQuery.trim() &&
        !item.title.toLowerCase().includes(filterQuery.trim().toLowerCase())
      ) {
        return false
      }
      return true
    })
  }, [movements, filterFrom, filterTo, filterType, filterQuery])

  const totals = useMemo(() => {
    const income = filteredMovements
      .filter((m) => m.type === 'income')
      .reduce((acc, m) => acc + Number(m.amount || 0), 0)
    const expense = filteredMovements
      .filter((m) => m.type === 'expense')
      .reduce((acc, m) => acc + Number(m.amount || 0), 0)
    const utility = income - expense
    const margin = income > 0 ? Math.round((utility / income) * 100) : 0
    return {
      income,
      expense,
      utility,
      margin,
      incomeCount: filteredMovements.filter((m) => m.type === 'income').length,
      expenseCount: filteredMovements.filter((m) => m.type === 'expense').length,
    }
  }, [filteredMovements])

  const visibleServices = useMemo(() => {
    const q = serviceSearch.trim().toLowerCase()
    if (!q) return servicesList
    return servicesList.filter(
      (s) =>
        s.name.toLowerCase().includes(q) || s.category.toLowerCase().includes(q)
    )
  }, [servicesList, serviceSearch])

  function showNotice(msg) {
    setErrorMsg('')
    setStatusMsg(msg)
  }

  function ConfirmInline({ confirmKey, onConfirm, compact = false }) {
    if (confirmDeleteKey !== confirmKey) {
      return (
        <button
          type="button"
          className="admin-action-btn"
          onClick={() => setConfirmDeleteKey(confirmKey)}
        >
          Eliminar
        </button>
      )
    }

    return (
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: compact ? '6px' : '8px',
        }}
      >
        <span
          style={{
            color: '#f28b75',
            fontWeight: 600,
            fontSize: compact ? '0.84rem' : '0.88rem',
          }}
        >
          ¿Seguro?
        </span>
        <button
          type="button"
          onClick={() => {
            setConfirmDeleteKey(null)
            onConfirm()
          }}
          style={{
            background: '#d95b43',
            color: '#fff',
            border: '1px solid rgba(255, 255, 255, 0.14)',
            borderRadius: '999px',
            padding: compact ? '5px 11px' : '6px 13px',
            fontWeight: 600,
            fontSize: compact ? '0.82rem' : '0.84rem',
            cursor: 'pointer',
          }}
        >
          Sí
        </button>
        <button
          type="button"
          onClick={() => setConfirmDeleteKey(null)}
          style={{
            background: 'rgba(255, 255, 255, 0.08)',
            color: '#e8eef0',
            border: '1px solid rgba(255, 255, 255, 0.16)',
            borderRadius: '999px',
            padding: compact ? '5px 11px' : '6px 13px',
            fontWeight: 600,
            fontSize: compact ? '0.82rem' : '0.84rem',
            cursor: 'pointer',
          }}
        >
          No
        </button>
      </span>
    )
  }

  async function toggleServiceActive(id) {
    const target = servicesList.find((s) => s.id === id)
    if (!target) return
    const nextActive = !target.active

    try {
      if (hasApi && token) {
        const updated = await updateAdminService(token, id, { active: nextActive })
        setServicesList((prev) =>
          prev.map((s) =>
            s.id === id ? { ...updated, image: resolveServiceImage(updated) } : s
          )
        )
      } else {
        setServicesList((prev) =>
          prev.map((s) => (s.id === id ? { ...s, active: nextActive } : s))
        )
      }
      notifyCatalogUpdated()
      showNotice('Visibilidad del servicio actualizada en la página.')
    } catch (err) {
      handleApiError(err, 'No se pudo actualizar la visibilidad del servicio.')
    }
  }

  async function deleteService(id) {
    try {
      if (hasApi && token) {
        await deleteAdminService(token, id)
      }
      setServicesList((prev) => prev.filter((s) => s.id !== id))
      if (editingService?.id === id) setEditingService(null)
      notifyCatalogUpdated()
      showNotice('Servicio eliminado.')
    } catch (err) {
      handleApiError(err, 'No se pudo eliminar el servicio.')
    }
  }

  function openNewService() {
    setEditingService({
      id: '',
      name: '',
      category: categories[0] || initialCategories[0],
      price: '',
      unit: '',
      image: '',
      active: true,
      isNew: true,
    })
  }

  function openEditService(service) {
    setEditingService({
      ...service,
      price: service.price ?? '',
      unit: service.unit || '',
      isNew: false,
    })
  }

  async function saveServiceForm(e) {
    e.preventDefault()
    if (!editingService?.name.trim()) return

    const parsedPrice =
      editingService.price === '' || editingService.price === null
        ? null
        : Number(editingService.price)

    const payload = {
      name: editingService.name.trim(),
      category: editingService.category,
      price: Number.isNaN(parsedPrice) ? null : parsedPrice,
      unit: editingService.unit.trim(),
      active: Boolean(editingService.active),
    }

    try {
      let saved
      if (hasApi && token) {
        saved = editingService.isNew
          ? await createAdminService(token, payload)
          : await updateAdminService(token, editingService.id, payload)
      } else {
        saved = {
          ...payload,
          id: editingService.isNew ? `s_${Date.now()}` : editingService.id,
        }
      }

      const hydrated = { ...saved, image: resolveServiceImage(saved) }
      setServicesList((prev) =>
        editingService.isNew
          ? [hydrated, ...prev]
          : prev.map((s) => (s.id === hydrated.id ? hydrated : s))
      )
      notifyCatalogUpdated()
      setEditingService(null)
      showNotice('Servicio guardado y actualizado en la página.')
    } catch (err) {
      handleApiError(err, 'No se pudo guardar el servicio.')
    }
  }

  async function handleSaveSite(sectionLabel, nextSiteOverride = null) {
    const payload = nextSiteOverride || siteForm
    try {
      if (hasApi && token) {
        const updated = await updateAdminSite(token, payload)
        setSiteForm(updated)
      }
      notifyCatalogUpdated()
      showNotice(`${sectionLabel} guardado y actualizado en la página.`)
    } catch (err) {
      handleApiError(err, `No se pudo guardar ${sectionLabel.toLowerCase()}.`)
    }
  }

  function addSocialRow() {
    const nextSocials = [
      ...(siteForm.socials || []),
      {
        id: `soc_${Date.now()}`,
        network: 'tiktok',
        label: 'TikTok',
        handle: '',
        url: '',
        active: true,
      },
    ]
    setSiteForm({ ...siteForm, socials: nextSocials })
  }

  function updateSocialRow(id, patch) {
    const nextSocials = (siteForm.socials || []).map((item) =>
      item.id === id ? { ...item, ...patch } : item
    )
    setSiteForm({ ...siteForm, socials: nextSocials })
  }

  async function removeSocialRow(id) {
    const nextSocials = (siteForm.socials || []).filter((item) => item.id !== id)
    const nextSite = { ...siteForm, socials: nextSocials }
    setSiteForm(nextSite)
    await handleSaveSite('Red social eliminada', nextSite)
  }

  function handleServiceSelectInTx(value) {
    setTxServiceId(value)
    if (!value) return
    const found = servicesList.find((s) => s.id === value)
    if (found) {
      setTxDesc(found.name)
      if (typeof found.price === 'number') setTxAmount(String(found.price))
    }
  }

  async function handleAddMovement(e) {
    e.preventDefault()
    const amountNum = Number(txAmount)
    if (!txDesc.trim() || !amountNum || amountNum <= 0) return

    const payload = {
      type: txType,
      serviceId: txServiceId,
      title: txDesc.trim(),
      amount: amountNum,
      date: txDate || todayIso(),
    }

    try {
      let created
      if (hasApi && token) {
        created = await createAdminMovement(token, payload)
        await loadFinanceSummary(rangeDays)
      } else {
        created = {
          ...payload,
          id: `m_${Date.now()}`,
          labelDate: payload.date,
        }
      }
      setMovements((prev) => [created, ...prev])
      setTxServiceId('')
      setTxAmount('')
      setTxDesc('')
      showNotice(txType === 'income' ? 'Ingreso guardado.' : 'Gasto guardado.')
    } catch (err) {
      handleApiError(err, 'No se pudo registrar el movimiento.')
    }
  }

  async function handleDeleteMovement(id) {
    try {
      if (hasApi && token) {
        await deleteAdminMovement(token, id)
        await loadFinanceSummary(rangeDays)
      }
      setMovements((prev) => prev.filter((m) => m.id !== id))
      showNotice('Movimiento eliminado.')
    } catch (err) {
      handleApiError(err, 'No se pudo eliminar el movimiento.')
    }
  }

  function exportMovementsCsv() {
    const header = 'Fecha,Tipo,Descripcion,Monto\n'
    const rows = filteredMovements
      .map(
        (m) =>
          `${m.date},${m.type === 'income' ? 'Ingreso' : 'Gasto'},"${m.title.replace(/"/g, '""')}",${m.amount}`
      )
      .join('\n')
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'movimientos-taller-dilan.csv'
    link.click()
    URL.revokeObjectURL(url)
  }

  async function handleSaveProfile(e) {
    e.preventDefault()
    try {
      if (hasApi && token) {
        const updatedSession = await updateAdminProfile(token, {
          name: profile.name,
          email: profile.email,
        })
        onSessionUpdate?.(updatedSession)
      }
      showNotice('Perfil actualizado.')
    } catch (err) {
      handleApiError(err, 'No se pudo actualizar el perfil.')
    }
  }

  async function handleChangePassword(e) {
    e.preventDefault()
    if (!currentPass || !newPass || newPass !== repeatPass) {
      setStatusMsg('')
      setErrorMsg('Verifica la contraseña actual y que la nueva coincida.')
      return
    }
    try {
      if (hasApi && token) {
        await changeAdminPassword(token, {
          currentPassword: currentPass,
          newPassword: newPass,
        })
      }
      setCurrentPass('')
      setNewPass('')
      setRepeatPass('')
      showNotice('Contraseña actualizada correctamente.')
    } catch (err) {
      handleApiError(err, 'No se pudo cambiar la contraseña.')
    }
  }

  function handleRangeChange(days) {
    setRangeDays(days)
    loadFinanceSummary(days)
  }

  const activeCount = servicesList.filter((s) => s.active).length
  const currentTabTitle = TABS.find((t) => t.id === activeTab)?.label || 'Resumen'
  const summaryStats = summaryData.summary
  const topServices = summaryData.topServices
  const chartDays = summaryData.chartDays

  return (
    <div className="admin-shell">
      <aside className="glass admin-sidebar">
        <div>
          <div className="admin-brand">
            <img src={logoTaller} alt="Taller Dilan · Mecánica de bicicletas" />
          </div>

          <nav className="admin-nav" aria-label="Secciones del panel">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`admin-nav-btn ${activeTab === tab.id ? 'is-active' : ''}`}
                onClick={() => {
                  setActiveTab(tab.id)
                  setConfirmDeleteKey(null)
                  setStatusMsg('')
                  setErrorMsg('')
                }}
              >
                <SidebarNavIcon tabId={tab.id} />
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>

        <div className="admin-sidebar-foot">
          <button
            type="button"
            className="admin-foot-link"
            onClick={() => onNavigate('/')}
          >
            <ExternalPageIcon />
            <span>Ver la página</span>
          </button>
          <button
            type="button"
            className="admin-foot-link"
            onClick={onLogout}
          >
            <LogoutIcon />
            <span>Cerrar sesión</span>
          </button>
        </div>
      </aside>

      <div className="admin-main">
        <header className="glass admin-topbar">
          <h1 className="admin-topbar-title">{currentTabTitle}</h1>

          <div className="admin-user-chip">
            <span className="admin-avatar">
              {(profile.name || 'A').charAt(0).toUpperCase()}
            </span>
            <div>
              <span className="admin-user-name">{profile.name}</span>
              <span className="admin-user-role">{profile.role}</span>
            </div>
          </div>
        </header>

        {loading && <p className="admin-notice">Cargando información del taller...</p>}
        {statusMsg && <p className="admin-notice">{statusMsg}</p>}
        {errorMsg && (
          <p
            className="admin-notice"
            role="alert"
            style={{
              background: 'rgba(220, 38, 38, 0.16)',
              borderColor: 'rgba(248, 113, 113, 0.4)',
              color: '#fecaca',
            }}
          >
            {errorMsg}
          </p>
        )}

        {activeTab === 'resumen' && (
          <>
            <div className="admin-subbar">
              <p className="admin-subbar-text">
                Hola, {profile.name}. Así va el taller.
              </p>

              <div className="admin-range-group">
                {[1, 7, 30].map((days) => (
                  <button
                    key={days}
                    type="button"
                    className={`admin-range-btn ${rangeDays === days ? 'is-active' : ''}`}
                    onClick={() => handleRangeChange(days)}
                  >
                    {days === 1 ? 'Hoy' : `${days} días`}
                  </button>
                ))}
              </div>
            </div>

            <div className="admin-kpis">
              <article className="glass admin-kpi-card">
                <span className="admin-kpi-label">↗ Ingresos</span>
                <p className="admin-kpi-value">{formatCop(summaryStats.income)}</p>
                <span className="admin-kpi-meta">{summaryStats.incomeCount} movimientos</span>
              </article>

              <article className="glass admin-kpi-card">
                <span className="admin-kpi-label">↘ Gastos</span>
                <p className="admin-kpi-value">{formatCop(summaryStats.expense)}</p>
                <span className="admin-kpi-meta">{summaryStats.expenseCount} movimientos</span>
              </article>

              <article className="glass admin-kpi-card is-accent">
                <span className="admin-kpi-label">$ Utilidad</span>
                <p className="admin-kpi-value">{formatCop(summaryStats.utility)}</p>
                <span className="admin-kpi-meta">{summaryStats.margin}% de margen</span>
              </article>
            </div>

            <div className="admin-grid-2">
              <article className="glass admin-card">
                <div className="admin-card-head">
                  <h2 className="admin-card-title">Ingresos y gastos</h2>
                  <div className="admin-chart-legend">
                    <span>
                      <i className="admin-dot-income" />
                      Ingresos
                    </span>
                    <span>
                      <i className="admin-dot-expense" />
                      Gastos
                    </span>
                    <span>Últimos 14 días</span>
                  </div>
                </div>

                <div className="admin-bars" aria-label="Gráfico de ingresos y gastos">
                  {chartDays.map((d) => (
                    <div key={d.label} className="admin-bar-col">
                      <div className="admin-bar-pair">
                        <span
                          className="admin-bar-inc"
                          style={{ height: `${d.incPct}%` }}
                        />
                        <span
                          className="admin-bar-exp"
                          style={{ height: `${d.expPct}%` }}
                        />
                      </div>
                      <span className="admin-bar-date">{d.label}</span>
                    </div>
                  ))}
                </div>
              </article>

              <article className="glass admin-card">
                <h2 className="admin-card-title">Accesos rápidos</h2>
                <div className="admin-quick-list">
                  <button
                    type="button"
                    className="admin-quick-item"
                    onClick={() => setActiveTab('finanzas')}
                  >
                    <span className="admin-quick-left">
                      <span className="admin-quick-icon">
                        <Plus size={16} />
                      </span>
                      <span>
                        <span className="admin-quick-title">Registrar ingreso o gasto</span>
                        <span className="admin-quick-sub">Anota un movimiento del día</span>
                      </span>
                    </span>
                    <ArrowRight size={16} />
                  </button>

                  <button
                    type="button"
                    className="admin-quick-item"
                    onClick={() => setActiveTab('servicios')}
                  >
                    <span className="admin-quick-left">
                      <span className="admin-quick-icon">
                        <SidebarNavIcon tabId="servicios" />
                      </span>
                      <span>
                        <span className="admin-quick-title">Gestionar servicios</span>
                        <span className="admin-quick-sub">Precios y disponibilidad</span>
                      </span>
                    </span>
                    <ArrowRight size={16} />
                  </button>

                  <button
                    type="button"
                    className="admin-quick-item"
                    onClick={() => onNavigate('/')}
                  >
                    <span className="admin-quick-left">
                      <span className="admin-quick-icon">
                        <ExternalPageIcon />
                      </span>
                      <span>
                        <span className="admin-quick-title">Ver la página</span>
                        <span className="admin-quick-sub">Como la ven tus clientes</span>
                      </span>
                    </span>
                    <ArrowRight size={16} />
                  </button>
                </div>
              </article>
            </div>

            <div className="admin-grid-2">
              <article className="glass admin-card">
                <div className="admin-card-head">
                  <h2 className="admin-card-title">Últimos movimientos</h2>
                  <button
                    type="button"
                    className="link-btn"
                    onClick={() => setActiveTab('finanzas')}
                  >
                    Ver todos →
                  </button>
                </div>

                <div className="admin-tx-list">
                  {movements.slice(0, 6).map((m) => (
                    <div key={m.id} className="admin-tx-row">
                      <div className="admin-tx-left">
                        <span
                          className={`admin-tx-badge ${m.type === 'expense' ? 'is-expense' : ''}`}
                        >
                          {m.type === 'income' ? '↗' : '↘'}
                        </span>
                        <div>
                          <span className="admin-tx-title">{m.title}</span>
                          <span className="admin-tx-sub">
                            {m.labelDate} · {m.type === 'income' ? 'Ingreso' : 'Gasto'}
                          </span>
                        </div>
                      </div>
                      <span
                        className={`admin-tx-amount ${m.type === 'income' ? 'is-income' : 'is-expense'}`}
                      >
                        {m.type === 'income' ? '+' : '-'}
                        {formatCop(m.amount)}
                      </span>
                    </div>
                  ))}
                </div>
              </article>

              <article className="glass admin-card">
                <h2 className="admin-card-title">Lo que más vende ({rangeDays} días)</h2>
                <div className="admin-top-list">
                  {topServices.length === 0 ? (
                    <p className="admin-subbar-text">Sin ingresos registrados en este periodo.</p>
                  ) : (
                    topServices.map((item) => (
                      <div key={item.name} className="admin-top-row">
                        <div className="admin-top-meta">
                          <span>{item.name}</span>
                          <span>{formatCop(item.total)}</span>
                        </div>
                        <div className="admin-progress">
                          <span style={{ width: `${item.pct}%` }} />
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </article>
            </div>
          </>
        )}

        {activeTab === 'servicios' && (
          <>
            <div className="admin-subbar">
              <p className="admin-subbar-text">
                Lo que cambies aquí se actualiza en la página. {activeCount} de{' '}
                {servicesList.length} visibles.
              </p>

              <button
                type="button"
                className="btn btn-glass btn-sm"
                onClick={openNewService}
              >
                <Plus size={15} />
                <span>Nuevo servicio</span>
              </button>
            </div>

            {editingService && (
              <form className="glass admin-card" onSubmit={saveServiceForm}>
                <div className="admin-card-head">
                  <h2 className="admin-card-title">
                    {editingService.isNew ? 'Nuevo servicio' : 'Editar servicio'}
                  </h2>
                  <button
                    type="button"
                    className="icon-btn sm"
                    onClick={() => setEditingService(null)}
                    aria-label="Cerrar formulario"
                  >
                    <Close size={16} />
                  </button>
                </div>

                <div className="admin-inline-2">
                  <label className="admin-field">
                    <span>Nombre</span>
                    <input
                      type="text"
                      value={editingService.name}
                      onChange={(e) =>
                        setEditingService({ ...editingService, name: e.target.value })
                      }
                      required
                    />
                  </label>

                  <label className="admin-field">
                    <span>Categoría</span>
                    <select
                      value={editingService.category}
                      onChange={(e) =>
                        setEditingService({
                          ...editingService,
                          category: e.target.value,
                        })
                      }
                    >
                      {categories.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className="admin-inline-2">
                  <label className="admin-field">
                    <span>Precio (vacío = A cotizar)</span>
                    <input
                      type="number"
                      min="0"
                      value={editingService.price}
                      onChange={(e) =>
                        setEditingService({ ...editingService, price: e.target.value })
                      }
                    />
                  </label>

                  <label className="admin-field">
                    <span>Unidad opcional (ej. c/u)</span>
                    <input
                      type="text"
                      value={editingService.unit}
                      onChange={(e) =>
                        setEditingService({ ...editingService, unit: e.target.value })
                      }
                    />
                  </label>
                </div>

                <div className="admin-row-actions">
                  <button type="submit" className="btn btn-lime btn-sm">
                    Guardar servicio
                  </button>
                  <button
                    type="button"
                    className="btn btn-glass btn-sm"
                    onClick={() => setEditingService(null)}
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            )}

            <article className="glass admin-card">
              <label className="admin-field admin-search">
                <input
                  type="search"
                  placeholder="Buscar servicio"
                  value={serviceSearch}
                  onChange={(e) => setServiceSearch(e.target.value)}
                />
              </label>

              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Servicio</th>
                      <th>Categoría</th>
                      <th>Precio</th>
                      <th>Visible</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleServices.map((service) => (
                      <tr key={service.id}>
                        <td>
                          <div className="admin-service-cell">
                            {service.image && (
                              <img
                                src={service.image}
                                alt={service.name}
                                className="admin-service-thumb"
                              />
                            )}
                            <span>{service.name}</span>
                          </div>
                        </td>
                        <td>
                          <span className="admin-cat-pill">{service.category}</span>
                        </td>
                        <td>
                          <span className="admin-price-text">
                            {formatServicePrice(service)}
                          </span>
                        </td>
                        <td>
                          <button
                            type="button"
                            className={`admin-switch ${service.active ? 'is-on' : ''}`}
                            aria-pressed={Boolean(service.active)}
                            aria-label={`Visible ${service.name}`}
                            onClick={() => toggleServiceActive(service.id)}
                          >
                            <span />
                          </button>
                        </td>
                        <td>
                          <div className="admin-row-actions">
                            <button
                              type="button"
                              className="admin-action-btn"
                              onClick={() => openEditService(service)}
                            >
                              Editar
                            </button>
                            <ConfirmInline
                              confirmKey={`service_${service.id}`}
                              onConfirm={() => deleteService(service.id)}
                            />
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </article>
          </>
        )}

        {activeTab === 'contenido' && (
          <>
            <div className="admin-subbar">
              <p className="admin-subbar-text">
                Edita los textos y datos del negocio.
              </p>

              <button
                type="button"
                className="btn btn-glass btn-sm"
                onClick={() => onNavigate('/')}
              >
                <span>Ver la página</span>
              </button>
            </div>

            <div className="admin-grid-2">
              <form
                className="glass admin-card"
                onSubmit={(e) => {
                  e.preventDefault()
                  handleSaveSite('Portada e historia')
                }}
              >
                <h2 className="admin-card-title">Portada e historia</h2>

                <label className="admin-field">
                  <span>Título de la portada</span>
                  <input
                    type="text"
                    value={siteForm.heroTitle || ''}
                    onChange={(e) =>
                      setSiteForm({ ...siteForm, heroTitle: e.target.value })
                    }
                  />
                  <span className="admin-field-hint">
                    Las dos últimas palabras salen en verde lima.
                  </span>
                </label>

                <label className="admin-field">
                  <span>Texto de la portada</span>
                  <textarea
                    maxLength={220}
                    value={siteForm.heroText || ''}
                    onChange={(e) =>
                      setSiteForm({ ...siteForm, heroText: e.target.value })
                    }
                  />
                  <span className="admin-field-meta">
                    {(siteForm.heroText || '').length}/220
                  </span>
                </label>

                <label className="admin-field">
                  <span>Historia del taller</span>
                  <textarea
                    value={siteForm.story || ''}
                    onChange={(e) =>
                      setSiteForm({ ...siteForm, story: e.target.value })
                    }
                  />
                </label>

                <div>
                  <button type="submit" className="btn btn-glass btn-sm">
                    Guardar textos
                  </button>
                </div>
              </form>

              <form
                className="glass admin-card"
                onSubmit={(e) => {
                  e.preventDefault()
                  handleSaveSite('Datos del negocio')
                }}
              >
                <h2 className="admin-card-title">Datos del negocio</h2>

                <label className="admin-field">
                  <span>Dirección</span>
                  <input
                    type="text"
                    value={siteForm.address || ''}
                    onChange={(e) =>
                      setSiteForm({ ...siteForm, address: e.target.value })
                    }
                  />
                </label>

                <label className="admin-field">
                  <span>Ciudad</span>
                  <input
                    type="text"
                    value={siteForm.city || ''}
                    onChange={(e) =>
                      setSiteForm({ ...siteForm, city: e.target.value })
                    }
                  />
                </label>

                <div className="admin-inline-2">
                  <label className="admin-field">
                    <span>Número de WhatsApp</span>
                    <input
                      type="text"
                      value={siteForm.whatsapp || ''}
                      onChange={(e) =>
                        setSiteForm({
                          ...siteForm,
                          whatsapp: e.target.value.replace(/\D/g, ''),
                        })
                      }
                    />
                    <span className="admin-field-hint">
                      Con indicativo, solo números.
                    </span>
                  </label>

                  <label className="admin-field">
                    <span>Horario</span>
                    <input
                      type="text"
                      value={siteForm.hours || ''}
                      onChange={(e) =>
                        setSiteForm({ ...siteForm, hours: e.target.value })
                      }
                    />
                  </label>
                </div>

                <label className="admin-field">
                  <span>Enlace de Google Maps</span>
                  <input
                    type="url"
                    value={siteForm.mapsUrl || ''}
                    onChange={(e) =>
                      setSiteForm({ ...siteForm, mapsUrl: e.target.value })
                    }
                  />
                  <span className="admin-field-hint">
                    Lo usa el botón Cómo llegar.
                  </span>
                </label>

                <div>
                  <button type="submit" className="btn btn-glass btn-sm">
                    Guardar datos
                  </button>
                </div>
              </form>
            </div>

            <form
              className="glass admin-card"
              onSubmit={(e) => {
                e.preventDefault()
                handleSaveSite('Redes sociales')
              }}
            >
              <div className="admin-card-head">
                <h2 className="admin-card-title">Redes sociales</h2>
                <button
                  type="button"
                  className="btn btn-glass btn-sm"
                  onClick={addSocialRow}
                >
                  <Plus size={14} />
                  <span>Agregar red</span>
                </button>
              </div>

              <div className="admin-social-list">
                {(siteForm.socials || []).map((soc) => {
                  const isFacebook = soc.network === 'facebook'
                  const isActive = soc.active !== false
                  const confirmKey = `social_${soc.id}`

                  return (
                    <div key={soc.id} className="admin-social-row">
                      <span
                        className={`admin-social-badge ${
                          isFacebook ? 'is-facebook' : 'is-tiktok'
                        }`}
                        aria-hidden="true"
                      >
                        {isFacebook ? <Facebook size={18} /> : <TikTok size={18} />}
                      </span>

                      <select
                        value={soc.network || 'tiktok'}
                        onChange={(e) =>
                          updateSocialRow(soc.id, {
                            network: e.target.value,
                            label: e.target.value === 'facebook' ? 'Facebook' : 'TikTok',
                          })
                        }
                      >
                        <option value="tiktok">TikTok</option>
                        <option value="facebook">Facebook</option>
                      </select>

                      <input
                        type="text"
                        placeholder="Usuario o handle"
                        value={soc.handle || ''}
                        onChange={(e) =>
                          updateSocialRow(soc.id, { handle: e.target.value })
                        }
                      />

                      <input
                        type="url"
                        placeholder="https://..."
                        value={soc.url || ''}
                        onChange={(e) =>
                          updateSocialRow(soc.id, { url: e.target.value })
                        }
                      />

                      <button
                        type="button"
                        className={`admin-switch ${isActive ? 'is-on' : ''}`}
                        aria-pressed={isActive}
                        aria-label={`Activar ${soc.label || soc.network}`}
                        onClick={() =>
                          updateSocialRow(soc.id, { active: !isActive })
                        }
                      >
                        <span />
                      </button>

                      {confirmDeleteKey === confirmKey ? (
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                          }}
                        >
                          <span
                            style={{
                              color: '#f28b75',
                              fontWeight: 600,
                              fontSize: '0.84rem',
                            }}
                          >
                            ¿Seguro?
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setConfirmDeleteKey(null)
                              removeSocialRow(soc.id)
                            }}
                            style={{
                              background: '#d95b43',
                              color: '#fff',
                              border: '1px solid rgba(255, 255, 255, 0.14)',
                              borderRadius: '999px',
                              padding: '5px 11px',
                              fontWeight: 600,
                              fontSize: '0.82rem',
                              cursor: 'pointer',
                            }}
                          >
                            Sí
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteKey(null)}
                            style={{
                              background: 'rgba(255, 255, 255, 0.08)',
                              color: '#e8eef0',
                              border: '1px solid rgba(255, 255, 255, 0.16)',
                              borderRadius: '999px',
                              padding: '5px 11px',
                              fontWeight: 600,
                              fontSize: '0.82rem',
                              cursor: 'pointer',
                            }}
                          >
                            No
                          </button>
                        </span>
                      ) : (
                        <button
                          type="button"
                          className="admin-social-remove"
                          aria-label="Eliminar red social"
                          onClick={() => setConfirmDeleteKey(confirmKey)}
                        >
                          <Close size={15} />
                        </button>
                      )}
                    </div>
                  )
                })}
              </div>

              <div>
                <button type="submit" className="btn btn-glass btn-sm">
                  Guardar redes
                </button>
              </div>
            </form>
          </>
        )}

        {activeTab === 'finanzas' && (
          <>
            <div className="admin-kpis">
              <article className="glass admin-kpi-card">
                <span className="admin-kpi-label">↗ Ingresos del filtro</span>
                <p className="admin-kpi-value">{formatCop(totals.income)}</p>
              </article>

              <article className="glass admin-kpi-card">
                <span className="admin-kpi-label">↘ Gastos del filtro</span>
                <p className="admin-kpi-value">{formatCop(totals.expense)}</p>
              </article>

              <article className="glass admin-kpi-card is-accent">
                <span className="admin-kpi-label">$ Utilidad</span>
                <p className="admin-kpi-value">{formatCop(totals.utility)}</p>
              </article>
            </div>

            <div className="admin-grid-2">
              <form className="glass admin-card" onSubmit={handleAddMovement}>
                <h2 className="admin-card-title">Registrar movimiento</h2>

                <div className="admin-type-toggle">
                  <button
                    type="button"
                    className={`admin-type-btn ${txType === 'income' ? 'is-active' : ''}`}
                    onClick={() => setTxType('income')}
                  >
                    ↗ Ingreso
                  </button>
                  <button
                    type="button"
                    className={`admin-type-btn ${txType === 'expense' ? 'is-active' : ''}`}
                    onClick={() => setTxType('expense')}
                  >
                    ↘ Gasto
                  </button>
                </div>

                <label className="admin-field">
                  <span>Servicio (opcional)</span>
                  <select
                    value={txServiceId}
                    onChange={(e) => handleServiceSelectInTx(e.target.value)}
                  >
                    <option value="">Sin servicio</option>
                    {servicesList.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                  <span className="admin-field-hint">
                    Llena el monto y la descripción por ti.
                  </span>
                </label>

                <div className="admin-inline-2">
                  <label className="admin-field">
                    <span>Monto</span>
                    <input
                      type="number"
                      min="1"
                      placeholder="$ 0"
                      value={txAmount}
                      onChange={(e) => setTxAmount(e.target.value)}
                      required
                    />
                  </label>

                  <label className="admin-field">
                    <span>Fecha</span>
                    <input
                      type="date"
                      value={txDate}
                      onChange={(e) => setTxDate(e.target.value)}
                      required
                    />
                  </label>
                </div>

                <label className="admin-field">
                  <span>Descripción</span>
                  <input
                    type="text"
                    placeholder="Ej. Mantenimiento bicicleta"
                    value={txDesc}
                    onChange={(e) => setTxDesc(e.target.value)}
                    required
                  />
                </label>

                <button
                  type="submit"
                  className="btn btn-lime btn-block"
                >
                  {txType === 'income' ? 'Guardar ingreso' : 'Guardar gasto'}
                </button>
              </form>

              <article className="glass admin-card">
                <div className="admin-card-head">
                  <h2 className="admin-card-title">Movimientos</h2>
                  <button
                    type="button"
                    className="btn btn-glass btn-sm"
                    onClick={exportMovementsCsv}
                  >
                    <span>↓ Exportar CSV</span>
                  </button>
                </div>

                <div className="admin-filters-4">
                  <label className="admin-field">
                    <span>Desde</span>
                    <input
                      type="date"
                      value={filterFrom}
                      onChange={(e) => setFilterFrom(e.target.value)}
                    />
                  </label>

                  <label className="admin-field">
                    <span>Hasta</span>
                    <input
                      type="date"
                      value={filterTo}
                      onChange={(e) => setFilterTo(e.target.value)}
                    />
                  </label>

                  <label className="admin-field">
                    <span>Tipo</span>
                    <select
                      value={filterType}
                      onChange={(e) => setFilterType(e.target.value)}
                    >
                      <option value="all">Todos</option>
                      <option value="income">Ingreso</option>
                      <option value="expense">Gasto</option>
                    </select>
                  </label>

                  <label className="admin-field">
                    <span>Buscar</span>
                    <input
                      type="text"
                      placeholder="Descripción"
                      value={filterQuery}
                      onChange={(e) => setFilterQuery(e.target.value)}
                    />
                  </label>
                </div>

                <div className="admin-tx-list">
                  {filteredMovements.map((m) => (
                    <div key={m.id} className="admin-tx-row">
                      <div className="admin-tx-left">
                        <span
                          className={`admin-tx-badge ${m.type === 'expense' ? 'is-expense' : ''}`}
                        >
                          {m.type === 'income' ? '↗' : '↘'}
                        </span>
                        <div>
                          <span className="admin-tx-title">{m.title}</span>
                          <span className="admin-tx-sub">
                            {m.labelDate} · {m.type === 'income' ? 'Ingreso' : 'Gasto'}
                          </span>
                        </div>
                      </div>

                      <div className="admin-tx-right">
                        <span
                          className={`admin-tx-amount ${m.type === 'income' ? 'is-income' : 'is-expense'}`}
                        >
                          {m.type === 'income' ? '+' : '-'}
                          {formatCop(m.amount)}
                        </span>
                        <ConfirmInline
                          confirmKey={`tx_${m.id}`}
                          onConfirm={() => handleDeleteMovement(m.id)}
                          compact
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </article>
            </div>
          </>
        )}

        {activeTab === 'cuenta' && (
          <div className="admin-grid-2">
            <form className="glass admin-card" onSubmit={handleSaveProfile}>
              <div className="admin-user-chip">
                <span className="admin-avatar">
                  {(profile.name || 'A').charAt(0).toUpperCase()}
                </span>
                <div>
                  <span className="admin-user-name">{profile.name}</span>
                  <span className="admin-user-role">{profile.email}</span>
                  <span className="admin-cat-pill">{profile.role}</span>
                </div>
              </div>

              <label className="admin-field">
                <span>Nombre</span>
                <input
                  type="text"
                  value={profile.name}
                  onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                />
              </label>

              <label className="admin-field">
                <span>Correo de acceso</span>
                <input
                  type="email"
                  value={profile.email}
                  onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                />
              </label>

              <div>
                <button type="submit" className="btn btn-glass btn-sm">
                  Guardar perfil
                </button>
              </div>
            </form>

            <div className="admin-quick-list">
              <form className="glass admin-card" onSubmit={handleChangePassword}>
                <h2 className="admin-card-title">Cambiar contraseña</h2>

                <label className="admin-field">
                  <span>Contraseña actual</span>
                  <input
                    type="password"
                    value={currentPass}
                    onChange={(e) => setCurrentPass(e.target.value)}
                  />
                </label>

                <label className="admin-field">
                  <span>Contraseña nueva</span>
                  <input
                    type="password"
                    value={newPass}
                    onChange={(e) => setNewPass(e.target.value)}
                  />
                </label>

                <label className="admin-field">
                  <span>Repite la contraseña nueva</span>
                  <input
                    type="password"
                    value={repeatPass}
                    onChange={(e) => setRepeatPass(e.target.value)}
                  />
                </label>

                <div>
                  <button type="submit" className="btn btn-glass btn-sm">
                    Cambiar contraseña
                  </button>
                </div>
              </form>

              <div className="glass admin-card">
                <h2 className="admin-card-title">Sesión y datos</h2>

                <button
                  type="button"
                  className="admin-quick-item"
                  onClick={onLogout}
                >
                  <span>
                    <span className="admin-quick-title">Cerrar sesión</span>
                    <span className="admin-quick-sub">
                      Sal del panel en este dispositivo
                    </span>
                  </span>
                  <ArrowRight size={16} />
                </button>

              </div>
            </div>
          </div>
        )}

        <nav className="glass admin-mobile-nav" aria-label="Navegación móvil">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`admin-mobile-btn ${activeTab === tab.id ? 'is-active' : ''}`}
              onClick={() => {
                setActiveTab(tab.id)
                setConfirmDeleteKey(null)
                setStatusMsg('')
                setErrorMsg('')
              }}
            >
              <SidebarNavIcon tabId={tab.id} />
              <span>{tab.label}</span>
            </button>
          ))}
        </nav>
      </div>
    </div>
  )
}
