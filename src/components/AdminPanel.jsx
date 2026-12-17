import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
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
  uploadAdminServiceImage,
  updateAdminProfile,
  updateAdminService,
  updateAdminSite,
} from '../api/client'
import logoTaller from '../assets/logo-taller-dilan.webp'
import '../styles/admin.css'
import { SOCIAL_NETWORKS, getSocialIcon } from '../lib/icons'
import { ArrowRight, Close, Plus } from './Icons'

const TABS = [
  {
    id: 'resumen',
    label: 'Resumen',
    hintTitle: 'Este es el resumen de tu taller.',
    hintBody:
      'Arriba eliges si quieres ver hoy, los últimos 7 días o los últimos 30 días.',
  },
  {
    id: 'servicios',
    label: 'Servicios',
    hintTitle: 'Aquí decides qué servicios se ven en la página.',
    hintBody:
      'Cada servicio dice “Se ve” o “No se ve”. Toca el interruptor para cambiarlo. Toca Editar para cambiar el nombre o el precio.',
  },
  {
    id: 'contenido',
    label: 'Contenido',
    hintTitle: 'Aquí cambias los textos, los datos y las redes sociales.',
    hintBody:
      'Cada tarjeta tiene su propio botón Guardar. Si cambias algo en una tarjeta, recuerda tocar su botón Guardar.',
  },
  {
    id: 'finanzas',
    label: 'Finanzas',
    hintTitle: 'Aquí anotas el dinero que entra y sale del taller.',
    hintBody:
      'Elige Ingreso (verde) o Gasto (rojo), escribe el monto y toca Guardar. Los totales de arriba cambian según los filtros de la lista.',
  },
  {
    id: 'cuenta',
    label: 'Cuenta',
    hintTitle: 'Aquí están tus datos de acceso.',
    hintBody:
      'Puedes cambiar tu nombre, usuario o contraseña. Cerrar sesión te saca del panel en este dispositivo.',
  },
]

function todayIso() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Bogota',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date())
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]))
  return `${values.year}-${values.month}-${values.day}`
}

function slugifyNetwork(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40)
}

function isValidHttpUrl(value) {
  if (!value) return true
  try {
    const parsed = new URL(value)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}

function SidebarNavIcon({ tabId }) {
  switch (tabId) {
    case 'resumen':
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 10.5 12 3l9 7.5" />
          <path d="M5.5 9.5V20h13V9.5" />
        </svg>
      )
    case 'servicios':
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M20.59 13.41 11 3H4v7l9.59 9.59a2 2 0 0 0 2.82 0l4.18-4.18a2 2 0 0 0 0-2.82Z" />
          <circle cx="7.5" cy="7.5" r="1.2" fill="currentColor" stroke="none" />
        </svg>
      )
    case 'contenido':
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="4" y="3" width="16" height="18" rx="2.5" />
          <path d="M8 8h8M8 12h8M8 16h5" />
        </svg>
      )
    case 'finanzas':
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 3v18" />
          <path d="M16 7.5c0-1.7-1.8-3-4-3s-4 1.3-4 3 1.8 2.6 4 3 4 1.3 4 3-1.8 3-4 3-4-1.3-4-3" />
        </svg>
      )
    case 'cuenta':
    default:
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="8" r="3.8" />
          <path d="M5 20a7 7 0 0 1 14 0" />
        </svg>
      )
  }
}

function ExternalPageIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
      <path d="M15 3h6v6" />
      <path d="M10 14 21 3" />
    </svg>
  )
}

function LogoutIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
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

function PasswordField({ id, label, visibilityLabel, value, onChange, autoComplete }) {
  const [visible, setVisible] = useState(false)

  return (
    <div className="admin-field">
      <label htmlFor={id}>{label}</label>
      <div className="admin-password-input">
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
        />
        <button
          type="button"
          className="admin-password-toggle"
          aria-label={`${visible ? 'Ocultar' : 'Mostrar'} ${visibilityLabel}`}
          aria-pressed={visible}
          aria-controls={id}
          onClick={() => setVisible((current) => !current)}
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
            {visible && <path d="m4 4 16 16" />}
          </svg>
        </button>
      </div>
    </div>
  )
}

export default function AdminPanel({ session, onNavigate, onLogout, onSessionUpdate }) {
  const token = session?.token || ''
  const [activeTab, setActiveTab] = useState('resumen')
  const [rangeDays, setRangeDays] = useState(30)
  const [statusMsg, setStatusMsg] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const [loading, setLoading] = useState(Boolean(hasApi && token))
  const [confirmDeleteKey, setConfirmDeleteKey] = useState(null)
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false)

  useEffect(() => {
    if (!logoutConfirmOpen) return undefined
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setLogoutConfirmOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [logoutConfirmOpen])

  const [categories, setCategories] = useState(initialCategories)
  const [servicesList, setServicesList] = useState(initialServices)
  const [serviceSearch, setServiceSearch] = useState('')
  const [editingService, setEditingService] = useState(null)
  const [serviceImageFile, setServiceImageFile] = useState(null)
  const [serviceImagePreview, setServiceImagePreview] = useState('')
  const cameraInputRef = useRef(null)
  const fileInputRef = useRef(null)
  const previewUrlRef = useRef('')

  const [siteForm, setSiteForm] = useState(initialSite)

  const [movements, setMovements] = useState([])
  const [summaryData, setSummaryData] = useState({
    summary: { income: 0, expense: 0, utility: 0, margin: 0, incomeCount: 0, expenseCount: 0 },
    topServices: [],
    chartDays: [],
  })

  const [txType, setTxType] = useState('income')
  const [txServiceId, setTxServiceId] = useState('')
  const [txExpenseWhat, setTxExpenseWhat] = useState('')
  const [txAmount, setTxAmount] = useState('')
  const [txDate, setTxDate] = useState(() => todayIso())
  const [txDesc, setTxDesc] = useState('')
  const [filterFrom, setFilterFrom] = useState('')
  const [filterTo, setFilterTo] = useState('')
  const [filterType, setFilterType] = useState('all')
  const [filterQuery, setFilterQuery] = useState('')

  const sessionProfile = {
    name: session?.user?.name || 'Administrador',
    username: session?.user?.username || '',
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

  useEffect(
    () => () => {
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current)
    },
    [],
  )

  function clearServiceImageSelection() {
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current)
    previewUrlRef.current = ''
    setServiceImageFile(null)
    setServiceImagePreview('')
  }

  function handleServiceImageChange(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      clearServiceImageSelection()
      setErrorMsg('Elige una imagen JPG, PNG o WebP.')
      setStatusMsg('')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      clearServiceImageSelection()
      setErrorMsg('La imagen debe pesar 5 MB o menos.')
      setStatusMsg('')
      return
    }
    clearServiceImageSelection()
    const preview = URL.createObjectURL(file)
    previewUrlRef.current = preview
    setServiceImageFile(file)
    setServiceImagePreview(preview)
    setErrorMsg('')
  }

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
          className={`admin-danger-btn ${compact ? 'is-compact' : ''}`}
          onClick={() => setConfirmDeleteKey(confirmKey)}
        >
          Eliminar
        </button>
      )
    }

    return (
      <span className={`admin-confirm-inline ${compact ? 'is-compact' : ''}`}>
        <span className="admin-confirm-inline-text">¿Seguro?</span>
        <button
          type="button"
          className="admin-confirm-yes"
          onClick={() => {
            setConfirmDeleteKey(null)
            onConfirm()
          }}
        >
          Sí
        </button>
        <button
          type="button"
          className="admin-confirm-no"
          onClick={() => setConfirmDeleteKey(null)}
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
      showNotice(
        nextActive
          ? `Listo: ${target.name} ya se ve en la página.`
          : `Listo: ${target.name} ya no se ve en la página.`
      )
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
      showNotice('Listo: servicio eliminado de la página.')
    } catch (err) {
      handleApiError(err, 'No se pudo eliminar el servicio.')
    }
  }

  function openNewService() {
    clearServiceImageSelection()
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
    scrollToServiceForm()
  }

  function openEditService(service) {
    clearServiceImageSelection()
    setEditingService({
      ...service,
      price: service.price ?? '',
      unit: service.unit || '',
      isNew: false,
    })
    scrollToServiceForm()
  }

  function scrollToServiceForm() {
    requestAnimationFrame(() => {
      const form = document.querySelector('.admin-service-form')
      if (form) {
        form.scrollIntoView({ behavior: 'smooth', block: 'start' })
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }
    })
  }

  async function saveServiceForm(e) {
    e.preventDefault()
    if (!editingService?.name.trim()) {
      setStatusMsg('')
      setErrorMsg('Escribe el nombre del servicio antes de guardarlo.')
      return
    }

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

      if (serviceImageFile && hasApi && token) {
        try {
          const imageResult = await uploadAdminServiceImage(
            token,
            saved.id,
            serviceImageFile,
          )
          saved = imageResult.service
        } catch (err) {
          const hydrated = { ...saved, image: resolveServiceImage(saved) }
          setServicesList((prev) =>
            editingService.isNew
              ? [hydrated, ...prev]
              : prev.map((service) => (service.id === hydrated.id ? hydrated : service)),
          )
          setEditingService({ ...editingService, id: saved.id, isNew: false })
          notifyCatalogUpdated()
          setStatusMsg('')
          setErrorMsg(
            `El servicio se guardó, pero no se pudo guardar la foto: ${err?.message || 'inténtalo de nuevo.'}`,
          )
          return
        }
      }

      const hydrated = { ...saved, image: resolveServiceImage(saved) }
      setServicesList((prev) =>
        editingService.isNew
          ? [hydrated, ...prev]
          : prev.map((s) => (s.id === hydrated.id ? hydrated : s))
      )
      notifyCatalogUpdated()
      clearServiceImageSelection()
      setEditingService(null)
      showNotice('Listo: servicio guardado y actualizado en la página.')
    } catch (err) {
      handleApiError(err, 'No se pudo guardar el servicio.')
    }
  }

  async function handleSaveSite(
    sectionLabel,
    nextSiteOverride = null,
    doneMessage = null
  ) {
    const payload = nextSiteOverride || siteForm

    if (payload.mapsUrl && !isValidHttpUrl(payload.mapsUrl)) {
      setStatusMsg('')
      setErrorMsg(
        'El enlace de Google Maps debe empezar por http:// o https://. Revísalo e intenta de nuevo.'
      )
      return
    }

    const badSocial = (payload.socials || []).find(
      (soc) => soc.url && !isValidHttpUrl(soc.url)
    )
    if (badSocial) {
      setStatusMsg('')
      setErrorMsg(
        `El enlace de ${badSocial.label || badSocial.network || 'la red social'} debe empezar por http:// o https://. Revísalo e intenta de nuevo.`
      )
      return
    }

    try {
      if (hasApi && token) {
        const updated = await updateAdminSite(token, payload)
        setSiteForm(updated)
      }
      notifyCatalogUpdated()
      showNotice(doneMessage || `Listo: ${sectionLabel} guardado en la página.`)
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
    await handleSaveSite(
      'Red social eliminada',
      nextSite,
      'Listo: red social eliminada de la página.'
    )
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
    if (!amountNum || amountNum <= 0) {
      setStatusMsg('')
      setErrorMsg('Escribe un monto mayor a 0 para guardar el movimiento.')
      return
    }

    const desc = txDesc.trim()
    const expenseWhat = txExpenseWhat.trim()
    const title =
      txType === 'expense'
        ? ([expenseWhat, desc].filter(Boolean).join(' · ').slice(0, 160) || 'Gasto')
        : desc
    if (!title) {
      setStatusMsg('')
      setErrorMsg('Escribe la descripción del ingreso para poder guardarlo.')
      return
    }

    const payload = {
      type: txType,
      serviceId: txType === 'income' ? txServiceId : '',
      title,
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
      setTxExpenseWhat('')
      setTxAmount('')
      setTxDesc('')
      showNotice(
        txType === 'income'
          ? 'Listo: ingreso guardado y sumado al resumen.'
          : 'Listo: gasto guardado y restado del resumen.'
      )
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
      showNotice('Listo: movimiento eliminado.')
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
    if (!profile.name.trim() || !/^[A-Za-z0-9._-]{3,40}$/.test(profile.username.trim())) {
      setStatusMsg('')
      setErrorMsg('Ingresa un nombre y un usuario válido de 3 a 40 caracteres.')
      return
    }
    try {
      if (hasApi && token) {
        const updatedSession = await updateAdminProfile(token, {
          name: profile.name,
          username: profile.username,
        })
        onSessionUpdate?.(updatedSession)
      }
      showNotice('Listo: perfil actualizado.')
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
      showNotice('Listo: contraseña actualizada correctamente.')
    } catch (err) {
      handleApiError(err, 'No se pudo cambiar la contraseña.')
    }
  }

  function handleRangeChange(days) {
    setRangeDays(days)
    loadFinanceSummary(days)
  }

  const activeCount = servicesList.filter((s) => s.active).length
  const currentTab = TABS.find((t) => t.id === activeTab) || TABS[0]
  const currentTabTitle = currentTab.label
  const summaryStats = summaryData.summary
  const topServices = summaryData.topServices
  const chartDays = summaryData.chartDays
  const recentChartDays = chartDays.slice(-5)
  const hasActiveFilters = Boolean(
    filterFrom || filterTo || filterType !== 'all' || filterQuery.trim()
  )

  function clearMovementFilters() {
    setFilterFrom('')
    setFilterTo('')
    setFilterType('all')
    setFilterQuery('')
  }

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
                aria-current={activeTab === tab.id ? 'page' : undefined}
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
            onClick={() => setLogoutConfirmOpen(true)}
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

        {loading && (
          <p className="admin-notice is-loading" role="status">
            Cargando la información del taller...
          </p>
        )}
        {statusMsg && (
          <p className="admin-notice is-success" role="status">
            <span aria-hidden="true">✓</span>
            <span>{statusMsg}</span>
          </p>
        )}
        {errorMsg && (
          <p className="admin-notice is-error" role="alert">
            <span aria-hidden="true">!</span>
            <span>{errorMsg}</span>
          </p>
        )}

        {!loading && (
          <div className="admin-guide" role="note">
            <span className="admin-guide-icon" aria-hidden="true">
              <SidebarNavIcon tabId={activeTab} />
            </span>
            <p className="admin-guide-text">
              <strong>{currentTab.hintTitle}</strong> {currentTab.hintBody}
            </p>
          </div>
        )}

        {activeTab === 'resumen' && (
          <>
            <div className="admin-subbar">
              <p className="admin-subbar-text">
                Hola, {profile.name}.{' '}
                {rangeDays === 1
                  ? 'Este es el resumen de hoy.'
                  : `Este es el resumen de los últimos ${rangeDays} días.`}
              </p>

              <div className="admin-range-group" role="group" aria-label="Periodo del resumen">
                {[1, 7, 30].map((days) => (
                  <button
                    key={days}
                    type="button"
                    className={`admin-range-btn ${rangeDays === days ? 'is-active' : ''}`}
                    aria-pressed={rangeDays === days}
                    onClick={() => handleRangeChange(days)}
                  >
                    {days === 1 ? 'Hoy' : `${days} días`}
                  </button>
                ))}
              </div>
            </div>

            <div className="admin-kpis">
              <article className="glass admin-kpi-card is-income">
                <span className="admin-kpi-label">↗ Ingresos</span>
                <p className="admin-kpi-value">{formatCop(summaryStats.income)}</p>
                <span className="admin-kpi-meta">{summaryStats.incomeCount} movimientos</span>
              </article>

              <article className="glass admin-kpi-card is-expense">
                <span className="admin-kpi-label">↘ Gastos</span>
                <p className="admin-kpi-value">{formatCop(summaryStats.expense)}</p>
                <span className="admin-kpi-meta">{summaryStats.expenseCount} movimientos</span>
              </article>

              <article className="glass admin-kpi-card is-utility">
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
                    <span className="admin-legend-income">
                      <i className="admin-dot-income" />
                      Ingresos
                    </span>
                    <span className="admin-legend-expense">
                      <i className="admin-dot-expense" />
                      Gastos
                    </span>
                    <span>Últimos 5 días</span>
                  </div>
                </div>

                <div className="admin-bars" aria-label="Gráfico de ingresos y gastos">
                  {recentChartDays.map((d) => (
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
                        <span className="admin-quick-title">Anotar ingreso o gasto</span>
                        <span className="admin-quick-sub">Registra el dinero que entra o sale</span>
                      </span>
                    </span>
                    <ArrowRight size={18} />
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
                        <span className="admin-quick-title">Editar servicios y precios</span>
                        <span className="admin-quick-sub">Elige qué se ve en la página</span>
                      </span>
                    </span>
                    <ArrowRight size={18} />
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
                        <span className="admin-quick-title">Ver mi página</span>
                        <span className="admin-quick-sub">Mírala como la ven tus clientes</span>
                      </span>
                    </span>
                    <ArrowRight size={18} />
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
                  {movements.length === 0 ? (
                    <p className="admin-empty">
                      Todavía no hay movimientos. Anótalos en la pestaña Finanzas.
                    </p>
                  ) : (
                    movements.slice(0, 6).map((m) => (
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
                              {m.labelDate} ·{' '}
                              <span
                                className={`admin-tx-type ${
                                  m.type === 'income' ? 'is-income' : 'is-expense'
                                }`}
                              >
                                {m.type === 'income' ? 'Ingreso' : 'Gasto'}
                              </span>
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
                    ))
                  )}
                </div>
              </article>

              <article className="glass admin-card">
                <h2 className="admin-card-title">
                  {rangeDays === 1
                    ? 'Lo que más vendió hoy'
                    : `Lo que más vende en ${rangeDays} días`}
                </h2>
                <div className="admin-top-list">
                  {topServices.length === 0 ? (
                    <p className="admin-empty">
                      Todavía no hay ingresos registrados en este periodo.
                    </p>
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
                Ahora se ven <strong>{activeCount}</strong> de{' '}
                <strong>{servicesList.length}</strong> servicios en la página.
              </p>

              <button
                type="button"
                className="btn btn-lime btn-sm"
                onClick={openNewService}
              >
                <Plus size={17} />
                <span>Nuevo servicio</span>
              </button>
            </div>

            {editingService && (
              <form
                className="glass admin-card admin-service-form"
                onSubmit={saveServiceForm}
              >
                <div className="admin-card-head">
                  <h2 className="admin-card-title">
                    {editingService.isNew ? 'Nuevo servicio' : 'Editar servicio'}
                  </h2>
                  <button
                    type="button"
                    className="icon-btn sm"
                    onClick={() => {
                      clearServiceImageSelection()
                      setEditingService(null)
                    }}
                    aria-label="Cerrar formulario"
                  >
                    <Close size={18} />
                  </button>
                </div>

                <p className="admin-form-note">
                  Escribe el nombre y el precio en pesos. Si dejas el precio vacío,
                  en la página aparece como “A cotizar”.
                </p>

                <div className="admin-inline-2">
                  <label className="admin-field">
                    <span>Nombre del servicio</span>
                    <input
                      type="text"
                      placeholder="Ej. Cambio de pastillas de freno"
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
                    <span>Precio en pesos (vacío = A cotizar)</span>
                    <input
                      type="number"
                      min="0"
                      placeholder="Ej. 25000"
                      value={editingService.price}
                      onChange={(e) =>
                        setEditingService({ ...editingService, price: e.target.value })
                      }
                    />
                  </label>

                  <label className="admin-field">
                    <span>Unidad (opcional, ej. c/u)</span>
                    <input
                      type="text"
                      placeholder="Ej. c/u"
                      value={editingService.unit}
                      onChange={(e) =>
                        setEditingService({ ...editingService, unit: e.target.value })
                      }
                    />
                  </label>
                </div>

                <div className="admin-field">
                  <span>Foto del servicio</span>
                  {serviceImagePreview || editingService.image ? (
                    <img
                      className="admin-photo-preview"
                      src={serviceImagePreview || editingService.image}
                      alt={`Vista previa de ${editingService.name || 'la foto del servicio'}`}
                    />
                  ) : (
                    <p className="admin-form-note">Todavía no hay una foto para este servicio.</p>
                  )}
                  <input
                    ref={cameraInputRef}
                    className="admin-file-input"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    capture="environment"
                    onChange={handleServiceImageChange}
                  />
                  <input
                    ref={fileInputRef}
                    className="admin-file-input"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleServiceImageChange}
                  />
                  <div className="admin-row-actions">
                    <button
                      type="button"
                      className="btn btn-glass"
                      onClick={() => cameraInputRef.current?.click()}
                    >
                      Tomar foto
                    </button>
                    <button
                      type="button"
                      className="btn btn-glass"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      Elegir de galería o archivos
                    </button>
                  </div>
                  <small className="admin-form-note">
                    JPG, PNG o WebP; máximo 5 MB. Se optimiza a WebP de hasta 1200 × 900 px.
                  </small>
                </div>

                <div className="admin-row-actions">
                  <button type="submit" className="btn btn-lime admin-save-btn">
                    Guardar servicio
                  </button>
                  <button
                    type="button"
                    className="btn btn-glass"
                    onClick={() => {
                      clearServiceImageSelection()
                      setEditingService(null)
                    }}
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            )}

            <article className="glass admin-card">
              <label className="admin-field admin-search">
                <span>Buscar servicio</span>
                <input
                  type="search"
                  placeholder="Nombre o categoría"
                  value={serviceSearch}
                  onChange={(e) => setServiceSearch(e.target.value)}
                />
              </label>

              {visibleServices.length === 0 ? (
                <div className="admin-empty">
                  <p>No se encontró ningún servicio con ese nombre.</p>
                  <button
                    type="button"
                    className="btn btn-glass btn-sm"
                    onClick={() => setServiceSearch('')}
                  >
                    Borrar búsqueda
                  </button>
                </div>
              ) : (
                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th className="admin-col-service">Servicio</th>
                        <th className="admin-col-category">Categoría</th>
                        <th className="admin-col-price">Precio</th>
                        <th className="admin-col-visible">Se ve en la página</th>
                        <th className="admin-col-actions">Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {visibleServices.map((service) => (
                        <tr key={service.id}>
                          <td className="admin-col-service">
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
                          <td className="admin-col-category">
                            <span className="admin-cat-pill">{service.category}</span>
                          </td>
                          <td className="admin-col-price">
                            <span className="admin-price-text">
                              {formatServicePrice(service)}
                            </span>
                          </td>
                          <td className="admin-col-visible">
                            <span
                              className={`admin-visible-label ${
                                service.active ? 'is-on' : 'is-off'
                              }`}
                            >
                              {service.active ? 'Se ve' : 'No se ve'}
                            </span>
                            <button
                              type="button"
                              className={`admin-switch ${service.active ? 'is-on' : ''}`}
                              aria-pressed={Boolean(service.active)}
                              aria-label={`Mostrar u ocultar ${service.name} en la página`}
                              onClick={() => toggleServiceActive(service.id)}
                            >
                              <span />
                            </button>
                          </td>
                          <td className="admin-col-actions">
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
              )}
            </article>
          </>
        )}

        {activeTab === 'contenido' && (
          <>
            <div className="admin-subbar">
              <p className="admin-subbar-text">
                Estos son los textos, los datos y las redes de tu página.
              </p>

              <button
                type="button"
                className="btn btn-glass btn-sm"
                onClick={() => onNavigate('/')}
              >
                <ExternalPageIcon />
                <span>Ver la página</span>
              </button>
            </div>

            <div className="admin-grid-2">
              <form
                className="glass admin-card"
                onSubmit={(e) => {
                  e.preventDefault()
                  handleSaveSite(
                    'Portada e historia',
                    null,
                    'Listo: portada e historia guardadas en la página.'
                  )
                }}
              >
                <h2 className="admin-card-title">Portada e historia</h2>
                <p className="admin-form-note">
                  Estos textos salen en la portada y en la sección “El taller”.
                </p>

                <label className="admin-field">
                  <span>Título de la portada</span>
                  <input
                    type="text"
                    maxLength={160}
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
                    maxLength={2000}
                    value={siteForm.story || ''}
                    onChange={(e) =>
                      setSiteForm({ ...siteForm, story: e.target.value })
                    }
                  />
                </label>

                <div className="admin-form-actions">
                  <button type="submit" className="btn btn-lime admin-save-btn">
                    Guardar textos
                  </button>
                </div>
              </form>

              <form
                className="glass admin-card"
                onSubmit={(e) => {
                  e.preventDefault()
                  handleSaveSite(
                    'Datos del negocio',
                    null,
                    'Listo: datos del negocio guardados en la página.'
                  )
                }}
              >
                <h2 className="admin-card-title">Datos del negocio</h2>
                <p className="admin-form-note">
                  Estos datos salen en Contacto y en el pie de la página.
                </p>

                <label className="admin-field">
                  <span>Dirección</span>
                  <input
                    type="text"
                    maxLength={200}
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
                    maxLength={120}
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
                      inputMode="numeric"
                      maxLength={30}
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
                      maxLength={120}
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
                    maxLength={300}
                    value={siteForm.mapsUrl || ''}
                    onChange={(e) =>
                      setSiteForm({ ...siteForm, mapsUrl: e.target.value })
                    }
                  />
                  <span className="admin-field-hint">
                    Lo usa el botón “Cómo llegar”.
                  </span>
                </label>

                <div className="admin-form-actions">
                  <button type="submit" className="btn btn-lime admin-save-btn">
                    Guardar datos
                  </button>
                </div>
              </form>
            </div>

            <form
              className="glass admin-card"
              onSubmit={(e) => {
                e.preventDefault()
                handleSaveSite(
                  'Redes sociales',
                  null,
                  'Listo: redes sociales guardadas en la página.'
                )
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
                  const isPreset = SOCIAL_NETWORKS.some(
                    (item) => item.value === soc.network
                  )
                  const selectValue = isPreset ? soc.network : 'custom'
                  const SocialIcon = getSocialIcon(soc.network)
                  const isActive = soc.active !== false
                  const confirmKey = `social_${soc.id}`

                  return (
                    <div
                      key={soc.id}
                      className={`admin-social-row ${selectValue === 'custom' ? 'has-custom' : ''}`}
                    >
                      <span
                        className={`admin-social-badge ${
                          isPreset ? `is-${soc.network}` : 'is-custom'
                        }`}
                        aria-hidden="true"
                      >
                        <SocialIcon size={18} />
                      </span>

                      <select
                        className="admin-social-network"
                        value={selectValue}
                        onChange={(e) => {
                          const value = e.target.value
                          if (value === 'custom') {
                            updateSocialRow(soc.id, { network: 'custom', label: '' })
                            return
                          }
                          const preset = SOCIAL_NETWORKS.find(
                            (item) => item.value === value
                          )
                          updateSocialRow(soc.id, {
                            network: value,
                            label: preset?.label || value,
                          })
                        }}
                      >
                        {SOCIAL_NETWORKS.map((network) => (
                          <option key={network.value} value={network.value}>
                            {network.label}
                          </option>
                        ))}
                        <option value="custom">Otra red</option>
                      </select>

                      {selectValue === 'custom' && (
                        <input
                          className="admin-social-custom"
                          type="text"
                          placeholder="Nombre de la red (ej. LinkedIn)"
                          aria-label="Nombre de la red social"
                          maxLength={40}
                          value={soc.label || ''}
                          onChange={(e) => {
                            const label = e.target.value
                            updateSocialRow(soc.id, {
                              label,
                              network: slugifyNetwork(label) || 'custom',
                            })
                          }}
                        />
                      )}

                      <input
                        className="admin-social-handle"
                        type="text"
                        placeholder="Usuario o handle"
                        maxLength={60}
                        value={soc.handle || ''}
                        onChange={(e) =>
                          updateSocialRow(soc.id, { handle: e.target.value })
                        }
                      />

                      <input
                        className="admin-social-url"
                        type="url"
                        placeholder="https://..."
                        maxLength={200}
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
                        <span className="admin-social-confirm">
                          <span className="admin-social-confirm-text">
                            ¿Seguro?
                          </span>
                          <button
                            type="button"
                            className="admin-social-confirm-yes"
                            onClick={() => {
                              setConfirmDeleteKey(null)
                              removeSocialRow(soc.id)
                            }}
                          >
                            Sí
                          </button>
                          <button
                            type="button"
                            className="admin-social-confirm-no"
                            onClick={() => setConfirmDeleteKey(null)}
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
                          <span>Eliminar</span>
                        </button>
                      )}
                    </div>
                  )
                })}
              </div>

              <div className="admin-form-actions">
                <button type="submit" className="btn btn-lime admin-save-btn">
                  Guardar redes
                </button>
              </div>
            </form>
          </>
        )}

        {activeTab === 'finanzas' && (
          <>
            <div className="admin-kpis">
              <article className="glass admin-kpi-card is-income">
                <span className="admin-kpi-label">↗ Ingresos del filtro</span>
                <p className="admin-kpi-value">{formatCop(totals.income)}</p>
              </article>

              <article className="glass admin-kpi-card is-expense">
                <span className="admin-kpi-label">↘ Gastos del filtro</span>
                <p className="admin-kpi-value">{formatCop(totals.expense)}</p>
              </article>

              <article className="glass admin-kpi-card is-utility">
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
                    className={`admin-type-btn is-income ${
                      txType === 'income' ? 'is-active' : ''
                    }`}
                    onClick={() => setTxType('income')}
                  >
                    ↗ Ingreso
                  </button>
                  <button
                    type="button"
                    className={`admin-type-btn is-expense ${
                      txType === 'expense' ? 'is-active' : ''
                    }`}
                    onClick={() => setTxType('expense')}
                  >
                    ↘ Gasto
                  </button>
                </div>

                {txType === 'income' ? (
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
                ) : (
                  <label className="admin-field">
                    <span>¿En qué fue el gasto? (opcional)</span>
                    <input
                      type="text"
                      placeholder="Ej. Repuestos, herramientas, servicios públicos"
                      value={txExpenseWhat}
                      onChange={(e) => setTxExpenseWhat(e.target.value)}
                    />
                  </label>
                )}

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
                  <span>
                    Descripción{txType === 'expense' ? ' (opcional)' : ''}
                  </span>
                  <input
                    type="text"
                    placeholder={
                      txType === 'expense'
                        ? 'Detalle adicional del gasto'
                        : 'Ej. Mantenimiento bicicleta'
                    }
                    value={txDesc}
                    onChange={(e) => setTxDesc(e.target.value)}
                    required={txType !== 'expense'}
                  />
                </label>

                <button
                  type="submit"
                  className="btn btn-lime btn-block admin-save-btn"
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

                {hasActiveFilters && (
                  <div className="admin-filters-foot">
                    <span>
                      Mostrando {filteredMovements.length} de {movements.length}{' '}
                      movimientos.
                    </span>
                    <button
                      type="button"
                      className="admin-clear-filters"
                      onClick={clearMovementFilters}
                    >
                      Limpiar filtros
                    </button>
                  </div>
                )}

                <div className="admin-tx-list">
                  {filteredMovements.length === 0 ? (
                    <div className="admin-empty">
                      <p>
                        {movements.length === 0
                          ? 'Todavía no has anotado ingresos ni gastos. Usa el formulario de la izquierda para registrar el primero.'
                          : 'No hay movimientos que coincidan con esos filtros.'}
                      </p>
                      {hasActiveFilters && (
                        <button
                          type="button"
                          className="admin-clear-filters"
                          onClick={clearMovementFilters}
                        >
                          Quitar filtros
                        </button>
                      )}
                    </div>
                  ) : (
                    filteredMovements.map((m) => (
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
                              {m.labelDate} ·{' '}
                              <span
                                className={`admin-tx-type ${
                                  m.type === 'income' ? 'is-income' : 'is-expense'
                                }`}
                              >
                                {m.type === 'income' ? 'Ingreso' : 'Gasto'}
                              </span>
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
                    ))
                  )}
                </div>
              </article>
            </div>
          </>
        )}

        {activeTab === 'cuenta' && (
          <div className="admin-grid-2">
            <form className="glass admin-card" onSubmit={handleSaveProfile}>
              <h2 className="admin-card-title">Tus datos</h2>
              <div className="admin-user-chip">
                <span className="admin-avatar">
                  {(profile.name || 'A').charAt(0).toUpperCase()}
                </span>
                <div>
                  <span className="admin-user-name">{profile.name}</span>
                  <span className="admin-user-role">{profile.username}</span>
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
                <span>Usuario de acceso</span>
                <input
                  type="text"
                  value={profile.username}
                  maxLength={40}
                  autoComplete="username"
                  autoCapitalize="none"
                  spellCheck="false"
                  onChange={(e) => setProfile({ ...profile, username: e.target.value })}
                  required
                />
              </label>

              <div className="admin-form-actions">
                <button type="submit" className="btn btn-lime admin-save-btn">
                  Guardar perfil
                </button>
              </div>
            </form>

            <div className="admin-quick-list">
              <form className="glass admin-card" onSubmit={handleChangePassword}>
                <h2 className="admin-card-title">Cambiar contraseña</h2>

                <PasswordField
                  id="admin-current-password"
                  label="Contraseña actual"
                  visibilityLabel="la contraseña actual"
                  value={currentPass}
                  onChange={(e) => setCurrentPass(e.target.value)}
                  autoComplete="current-password"
                />

                <PasswordField
                  id="admin-new-password"
                  label="Contraseña nueva"
                  visibilityLabel="la contraseña nueva"
                  value={newPass}
                  onChange={(e) => setNewPass(e.target.value)}
                  autoComplete="new-password"
                />

                <PasswordField
                  id="admin-repeat-password"
                  label="Repite la contraseña nueva"
                  visibilityLabel="la confirmación de la contraseña nueva"
                  value={repeatPass}
                  onChange={(e) => setRepeatPass(e.target.value)}
                  autoComplete="new-password"
                />

                <p className="admin-form-note">
                  Para cambiar la contraseña, escribe primero la que usas hoy y luego
                  la nueva dos veces.
                </p>

                <div className="admin-form-actions">
                  <button type="submit" className="btn btn-lime admin-save-btn">
                    Cambiar contraseña
                  </button>
                </div>
              </form>

              <div className="glass admin-card">
                <h2 className="admin-card-title">Sesión y datos</h2>

                <button
                  type="button"
                  className="admin-quick-item"
                  onClick={() => setLogoutConfirmOpen(true)}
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
              aria-current={activeTab === tab.id ? 'page' : undefined}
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

      {logoutConfirmOpen && (
        <div
          className="admin-modal-backdrop"
          role="presentation"
          onClick={() => setLogoutConfirmOpen(false)}
        >
          <div
            className="glass admin-confirm-dialog"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="logout-dialog-title"
            aria-describedby="logout-dialog-desc"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id="logout-dialog-title" className="admin-card-title">
              Cerrar sesión
            </h2>
            <p id="logout-dialog-desc" className="admin-confirm-text">
              ¿Seguro que quieres cerrar sesión?
            </p>
            <div className="admin-confirm-actions">
              <button
                type="button"
                className="admin-confirm-cancel"
                onClick={() => setLogoutConfirmOpen(false)}
              >
                Cancelar
              </button>
              <button
                type="button"
                className="admin-confirm-logout"
                onClick={() => {
                  setLogoutConfirmOpen(false)
                  onLogout()
                }}
              >
                Sí, cerrar sesión
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
