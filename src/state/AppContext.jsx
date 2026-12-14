// Global app state: data from the API, the signed-in user, favourites,
// the compare list, toasts and the shared modals.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { createApi } from '../data/api/index.js'
import { useI18n } from '../lib/i18n.jsx'

const AppCtx = createContext(null)
const COMPARE_KEY = 'av.compare'
const MAX_COMPARE = 3

function loadCompare() {
  try {
    const v = JSON.parse(localStorage.getItem(COMPARE_KEY) || '[]')
    return Array.isArray(v) ? v.slice(0, MAX_COMPARE) : []
  } catch {
    return []
  }
}

export function AppProvider({ children }) {
  const { t, errorText } = useI18n()
  const [api, setApi] = useState(null)
  const [status, setStatus] = useState('loading') // loading | ready | error
  const [loadError, setLoadError] = useState(null)
  const [categories, setCategories] = useState([])
  const [products, setProducts] = useState([])
  const [session, setSession] = useState(null)
  const [favorites, setFavorites] = useState(() => new Set())
  const [compare, setCompare] = useState(loadCompare)
  const [toasts, setToasts] = useState([])
  const [authModal, setAuthModal] = useState(null)
  const [inquiry, setInquiry] = useState(null)
  const [confirmState, setConfirmState] = useState(null)
  const apiRef = useRef(null)

  const toast = useCallback((text, tone = 'ok') => {
    const id = Math.random().toString(36).slice(2)
    setToasts((list) => [...list.slice(-2), { id, text, tone }])
    setTimeout(() => setToasts((list) => list.filter((x) => x.id !== id)), 3200)
  }, [])

  const toastError = useCallback((err) => {
    // Expected errors (with a code) are shown to the user; only unknown ones are logged as errors.
    if (err?.code) console.warn('[AutoVerkoop]', err.code, err.message && err.message !== err.code ? err.message : '')
    else console.error(err)
    toast(errorText(err), 'error')
  }, [toast, errorText])

  const reload = useCallback(async () => {
    const a = apiRef.current
    if (!a) return
    const [cats, prods] = await Promise.all([a.listCategories(), a.listProducts()])
    setCategories(cats)
    setProducts(prods)
  }, [])

  // Boot: pick backend, load catalogue and session.
  useEffect(() => {
    let unsubscribe = null
    let cancelled = false
    ;(async () => {
      try {
        const a = await createApi()
        if (cancelled) return
        apiRef.current = a
        setApi(a)
        const [cats, prods, sess] = await Promise.all([a.listCategories(), a.listProducts(), a.getSession()])
        if (cancelled) return
        setCategories(cats)
        setProducts(prods)
        setSession(sess)
        if (sess) setFavorites(new Set(await a.listFavorites()))
        unsubscribe = a.onAuthChange(async (s) => {
          setSession(s)
          try {
            setFavorites(new Set(s ? await a.listFavorites() : []))
            await reload() // admins also see hidden products
          } catch (e) {
            console.error(e)
          }
        })
        setStatus('ready')
      } catch (e) {
        console.error(e)
        setLoadError(e)
        setStatus('error')
      }
    })()
    return () => {
      cancelled = true
      if (unsubscribe) unsubscribe()
    }
  }, [reload])

  useEffect(() => {
    try { localStorage.setItem(COMPARE_KEY, JSON.stringify(compare)) } catch { /* ignore */ }
  }, [compare])

  const catById = useMemo(() => Object.fromEntries(categories.map((c) => [c.id, c])), [categories])
  const catBySlug = useMemo(() => Object.fromEntries(categories.map((c) => [c.slug, c])), [categories])
  const productById = useMemo(() => Object.fromEntries(products.map((p) => [p.id, p])), [products])
  const visibleProducts = useMemo(
    () => products.filter((p) => p.published !== false && catById[p.categoryId]),
    [products, catById],
  )
  const kindOf = useCallback((p) => catById[p?.categoryId]?.kind || 'other', [catById])
  const isAdmin = session?.profile?.role === 'admin'

  // Compare list keeps only items that still exist.
  const compareItems = useMemo(() => compare.map((id) => productById[id]).filter(Boolean), [compare, productById])

  const toggleFavorite = useCallback(async (productId) => {
    if (!session) {
      setAuthModal({ reason: 'fav', after: { favorite: productId } })
      return
    }
    const on = !favorites.has(productId)
    setFavorites((s) => {
      const n = new Set(s)
      if (on) n.add(productId)
      else n.delete(productId)
      return n
    })
    try {
      await apiRef.current.setFavorite(productId, on)
      toast(t(on ? 'fav.added' : 'fav.removed'))
    } catch (e) {
      setFavorites((s) => {
        const n = new Set(s)
        if (on) n.delete(productId)
        else n.add(productId)
        return n
      })
      toastError(e)
    }
  }, [session, favorites, toast, toastError, t])

  const toggleCompare = useCallback((productId) => {
    if (compare.includes(productId)) {
      setCompare(compare.filter((x) => x !== productId))
      toast(t('cmp.removed'))
      return
    }
    if (compare.length >= MAX_COMPARE) {
      toast(t('cmp.max'), 'warn')
      return
    }
    setCompare([...compare, productId])
    toast(t('cmp.added'))
  }, [compare, toast, t])

  const askConfirm = useCallback(
    (opts) => new Promise((resolve) => setConfirmState({ ...opts, resolve })),
    [],
  )

  const closeConfirm = useCallback((answer) => {
    setConfirmState((s) => {
      if (s) s.resolve(answer)
      return null
    })
  }, [])

  // After logging in from the "save favourite" prompt, finish that action.
  const afterLogin = useCallback(async (after) => {
    if (after?.favorite && apiRef.current) {
      try {
        await apiRef.current.setFavorite(after.favorite, true)
        setFavorites((s) => new Set(s).add(after.favorite))
        toast(t('fav.added'))
      } catch (e) {
        toastError(e)
      }
    }
  }, [toast, toastError, t])

  const value = {
    api, status, loadError, mode: api?.mode || 'demo', cloudError: api?.cloudError || null,
    categories, products, visibleProducts, catById, catBySlug, productById, kindOf, reload,
    session, setSession, isAdmin,
    favorites, toggleFavorite,
    compare, compareItems, toggleCompare, clearCompare: () => setCompare([]),
    removeCompare: (id) => setCompare((c) => c.filter((x) => x !== id)),
    toasts, toast, toastError,
    authModal, openAuth: (opts = {}) => setAuthModal(opts), closeAuth: () => setAuthModal(null), afterLogin,
    inquiry, openInquiry: (opts) => setInquiry(opts), closeInquiry: () => setInquiry(null),
    confirmState, askConfirm, closeConfirm,
  }

  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>
}

export function useApp() {
  return useContext(AppCtx)
}
