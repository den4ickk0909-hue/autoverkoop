// Demo backend: the whole site works without a server.
// Everything (accounts, favourites, admin edits, photos) is saved in this browser.
import { kvGet, kvSet, kvDel } from './kv.js'
import { buildSeed } from '../seed.js'
import { compressImage, blobToDataUrl } from '../../lib/imageTools.js'
import { uid } from './uid.js'
import { DEMO_ADMIN } from '../../lib/demoAdmin.js'

const DB_KEY = 'demo-db-v1'
const SESSION_KEY = 'av.demo-session'

async function hash(text) {
  const data = new TextEncoder().encode('autoverkoop:' + text)
  if (globalThis.crypto?.subtle) {
    const buf = await crypto.subtle.digest('SHA-256', data)
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
  }
  let h = 5381
  for (const b of data) h = ((h << 5) + h + b) | 0
  return 'weak-' + (h >>> 0).toString(16)
}

function fail(code) {
  const e = new Error(code)
  e.code = code
  return e
}

const clone = (v) => (v === undefined ? v : JSON.parse(JSON.stringify(v)))

export async function createDemoApi() {
  let db = await kvGet(DB_KEY)
  if (!db || !Array.isArray(db.categories)) db = await freshDb()
  const listeners = new Set()

  async function freshDb() {
    const { categories, products } = buildSeed(uid)
    const fresh = {
      version: 1,
      categories,
      products,
      users: [{ id: uid(), email: DEMO_ADMIN.email, name: 'Demo admin', role: 'admin', pass: await hash(DEMO_ADMIN.password), createdAt: new Date().toISOString() }],
      favorites: {},
      inquiries: [],
    }
    await kvSet(DB_KEY, fresh)
    return fresh
  }

  const save = () => kvSet(DB_KEY, db)

  function readSessionId() {
    try { return localStorage.getItem(SESSION_KEY) } catch { return null }
  }
  function writeSessionId(id) {
    try {
      if (id) localStorage.setItem(SESSION_KEY, id)
      else localStorage.removeItem(SESSION_KEY)
    } catch { /* private mode */ }
  }
  function currentUser() {
    const id = readSessionId()
    return db.users.find((u) => u.id === id) || null
  }
  function sessionOf(user) {
    if (!user) return null
    return { user: { id: user.id, email: user.email }, profile: { id: user.id, email: user.email, name: user.name || '', role: user.role } }
  }
  function emitAuth() {
    const s = sessionOf(currentUser())
    listeners.forEach((cb) => cb(s))
  }
  function requireAdmin() {
    const u = currentUser()
    if (!u || u.role !== 'admin') throw fail('forbidden')
    return u
  }

  return {
    mode: 'demo',

    // ── Catalogue ────────────────────────────────────────────────────
    async listCategories() {
      return clone([...db.categories].sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0)))
    },
    async listProducts() {
      const admin = currentUser()?.role === 'admin'
      return clone(
        [...db.products]
          .filter((p) => admin || p.published !== false)
          .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt))),
      )
    },

    // ── Admin: departments ───────────────────────────────────────────
    async saveCategory(cat) {
      requireAdmin()
      if (db.categories.some((c) => c.slug === cat.slug && c.id !== cat.id)) throw fail('slug-taken')
      if (cat.id) {
        db.categories = db.categories.map((c) => (c.id === cat.id ? { ...c, ...cat } : c))
      } else {
        const sort = Math.max(0, ...db.categories.map((c) => c.sort || 0)) + 1
        cat = { ...cat, id: uid(), sort }
        db.categories.push(cat)
      }
      await save()
      return clone(db.categories.find((c) => c.id === cat.id))
    },
    async deleteCategory(id) {
      requireAdmin()
      if (db.products.some((p) => p.categoryId === id)) throw fail('category-not-empty')
      db.categories = db.categories.filter((c) => c.id !== id)
      await save()
    },
    async reorderCategories(ids) {
      requireAdmin()
      ids.forEach((id, i) => {
        const c = db.categories.find((x) => x.id === id)
        if (c) c.sort = i + 1
      })
      await save()
    },

    // ── Admin: products ──────────────────────────────────────────────
    async saveProduct(product) {
      requireAdmin()
      const clean = {
        categoryId: product.categoryId,
        title: product.title || {},
        description: product.description || {},
        price: Number(product.price) || 0,
        oldPrice: product.oldPrice === '' || product.oldPrice == null ? null : Number(product.oldPrice),
        images: product.images || [],
        specs: product.specs || {},
        featured: !!product.featured,
        published: product.published !== false,
      }
      if (product.id && db.products.some((p) => p.id === product.id)) {
        db.products = db.products.map((p) => (p.id === product.id ? { ...p, ...clean, updatedAt: new Date().toISOString() } : p))
      } else {
        product = { ...clean, id: uid(), createdAt: new Date().toISOString() }
        db.products.unshift(product)
      }
      await save()
      return clone(db.products.find((p) => p.id === product.id))
    },
    async deleteProduct(id) {
      requireAdmin()
      db.products = db.products.filter((p) => p.id !== id)
      Object.keys(db.favorites).forEach((u) => {
        db.favorites[u] = db.favorites[u].filter((x) => x !== id)
      })
      await save()
    },
    async uploadImage(file) {
      requireAdmin()
      const { blob } = await compressImage(file, { maxSize: 1600, quality: 0.8 })
      return blobToDataUrl(blob)
    },
    async deleteImage() {
      /* photos live inside the product record in demo mode */
    },

    // ── Auth ─────────────────────────────────────────────────────────
    async getSession() {
      return sessionOf(currentUser())
    },
    onAuthChange(cb) {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    async signUp({ email, password, name }) {
      email = String(email || '').trim().toLowerCase()
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw fail('auth/email')
      if (String(password || '').length < 6) throw fail('auth/weak')
      if (db.users.some((u) => u.email === email)) throw fail('auth/exists')
      const user = { id: uid(), email, name: String(name || '').trim(), role: 'user', pass: await hash(password), createdAt: new Date().toISOString() }
      db.users.push(user)
      await save()
      writeSessionId(user.id)
      emitAuth()
      return { session: sessionOf(user), needsConfirm: false }
    },
    async signIn({ email, password }) {
      email = String(email || '').trim().toLowerCase()
      const user = db.users.find((u) => u.email === email)
      if (!user || user.pass !== (await hash(password))) throw fail('auth/invalid')
      writeSessionId(user.id)
      emitAuth()
      return sessionOf(user)
    },
    async signOut() {
      writeSessionId(null)
      emitAuth()
    },
    async updateProfile({ name }) {
      const u = currentUser()
      if (!u) throw fail('auth/required')
      u.name = String(name || '').trim()
      await save()
      emitAuth()
      return sessionOf(u).profile
    },

    // ── Favourites ───────────────────────────────────────────────────
    async listFavorites() {
      const u = currentUser()
      return u ? [...(db.favorites[u.id] || [])] : []
    },
    async setFavorite(productId, on) {
      const u = currentUser()
      if (!u) throw fail('auth/required')
      const list = new Set(db.favorites[u.id] || [])
      if (on) list.add(productId)
      else list.delete(productId)
      db.favorites[u.id] = [...list]
      await save()
    },

    // ── Requests (contact / viewing) ─────────────────────────────────
    async createInquiry(data) {
      const u = currentUser()
      db.inquiries.unshift({ ...clone(data), id: uid(), status: 'new', userId: u?.id || null, createdAt: new Date().toISOString() })
      await save()
    },
    async listInquiries() {
      requireAdmin()
      return clone(db.inquiries)
    },
    async updateInquiry(id, patch) {
      requireAdmin()
      db.inquiries = db.inquiries.map((q) => (q.id === id ? { ...q, ...patch } : q))
      await save()
    },
    async deleteInquiry(id) {
      requireAdmin()
      db.inquiries = db.inquiries.filter((q) => q.id !== id)
      await save()
    },

    // ── Dashboard helpers ────────────────────────────────────────────
    async countUsers() {
      requireAdmin()
      return db.users.length
    },
    async isEmpty() {
      return db.categories.length === 0
    },
    async importSeed() {
      requireAdmin()
      const { categories, products } = buildSeed(uid)
      db.categories.push(...categories.map((c, i) => ({ ...c, sort: db.categories.length + i + 1 })))
      db.products.unshift(...products)
      await save()
    },
    async resetDemo() {
      await kvDel(DB_KEY)
      db = await freshDb()
      writeSessionId(null)
      emitAuth()
    },
  }
}
