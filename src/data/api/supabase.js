// Cloud backend: Supabase (Postgres + Auth + Storage).
// Security is enforced in the database by Row Level Security (see supabase/schema.sql).
import { createClient } from '@supabase/supabase-js'
import { buildSeed } from '../seed.js'
import { compressImage } from '../../lib/imageTools.js'
import { uid } from './uid.js'

const BUCKET = 'product-images'
const STORAGE_MARKER = `/storage/v1/object/public/${BUCKET}/`

function fail(code, cause) {
  const e = new Error(code)
  e.code = code
  if (cause) e.cause = cause
  return e
}

function mapError(error) {
  const msg = String(error?.message || '').toLowerCase()
  const code = error?.code || ''
  if (code === '23505') return fail('slug-taken', error)
  if (code === '23503') return fail('category-not-empty', error)
  if (code === '42501' || msg.includes('row-level security') || msg.includes('permission denied')) return fail('forbidden', error)
  if (code === 'PGRST205' || code === '42P01' || msg.includes('could not find the table')) return fail('schema-missing', error)
  if (msg.includes('failed to fetch') || msg.includes('networkerror')) return fail('network', error)
  const e = new Error(error?.message || 'error')
  e.code = code || 'error'
  return e
}

function mapAuthError(error) {
  const msg = String(error?.message || '').toLowerCase()
  const code = error?.code || ''
  if (code === 'invalid_credentials' || msg.includes('invalid login')) return fail('auth/invalid', error)
  if (code === 'user_already_exists' || code === 'email_exists' || msg.includes('already registered')) return fail('auth/exists', error)
  if (code === 'weak_password' || msg.includes('password should')) return fail('auth/weak', error)
  if (code === 'email_not_confirmed' || msg.includes('not confirmed')) return fail('auth/unconfirmed', error)
  // Supabase's built-in mail only reaches the project's own team: "Confirm email" must be off (see the guide).
  if (code === 'email_address_not_authorized' || msg.includes('not authorized')) return fail('auth/mail-blocked', error)
  if (code.includes('rate_limit') || msg.includes('rate limit')) return fail('auth/rate', error)
  if (code === 'signup_disabled' || code === 'email_provider_disabled') return fail('auth/disabled', error)
  if (code === 'email_address_invalid' || (msg.includes('invalid') && msg.includes('email'))) return fail('auth/email', error)
  if (msg.includes('failed to fetch')) return fail('network', error)
  const e = new Error(error?.message || 'auth error')
  e.code = 'auth/other'
  return e
}

function check(res) {
  if (res.error) throw mapError(res.error)
  return res.data
}

const mapCat = (r) => ({ id: r.id, slug: r.slug, name: r.name || {}, kind: r.kind || 'other', icon: r.icon || 'box', sort: r.sort ?? 0 })

const mapProd = (r) => ({
  id: r.id,
  categoryId: r.category_id,
  title: r.title || {},
  description: r.description || {},
  price: Number(r.price) || 0,
  oldPrice: r.old_price === null || r.old_price === undefined ? null : Number(r.old_price),
  images: r.images || [],
  specs: r.specs || {},
  featured: !!r.featured,
  published: r.published !== false,
  createdAt: r.created_at,
})

const toProdRow = (p) => ({
  category_id: p.categoryId,
  title: p.title || {},
  description: p.description || {},
  price: Number(p.price) || 0,
  old_price: p.oldPrice === '' || p.oldPrice === null || p.oldPrice === undefined ? null : Number(p.oldPrice),
  images: p.images || [],
  specs: p.specs || {},
  featured: !!p.featured,
  published: p.published !== false,
})

const mapInquiry = (r) => ({
  id: r.id,
  productId: r.product_id,
  productTitle: r.product_title,
  type: r.type,
  name: r.name,
  email: r.email,
  phone: r.phone,
  preferredDate: r.preferred_date,
  message: r.message,
  status: r.status,
  createdAt: r.created_at,
})

export async function createSupabaseApi(config) {
  const sb = createClient(config.supabaseUrl, config.supabaseKey, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
  })

  async function loadProfile(user) {
    const fallback = { id: user.id, email: user.email, name: user.user_metadata?.name || '', role: 'user' }
    const { data, error } = await sb.from('profiles').select('id,email,name,role').eq('id', user.id).maybeSingle()
    if (error || !data) return fallback
    return { id: data.id, email: data.email || user.email, name: data.name || '', role: data.role || 'user' }
  }

  async function sessionOf(session) {
    const user = session?.user
    if (!user) return null
    return { user: { id: user.id, email: user.email }, profile: await loadProfile(user) }
  }

  async function currentUserId() {
    const { data } = await sb.auth.getSession()
    return data.session?.user?.id || null
  }

  async function removeFiles(urls) {
    const paths = (urls || [])
      .filter((u) => typeof u === 'string' && u.includes(STORAGE_MARKER))
      .map((u) => decodeURIComponent(u.split(STORAGE_MARKER)[1].split('?')[0]))
    if (!paths.length) return
    const { error } = await sb.storage.from(BUCKET).remove(paths)
    if (error) console.warn('[AutoVerkoop] Could not delete photos', error)
  }

  return {
    mode: 'cloud',

    // ── Catalogue ────────────────────────────────────────────────────
    async listCategories() {
      const data = check(await sb.from('categories').select('*').order('sort', { ascending: true }).order('created_at', { ascending: true }))
      return data.map(mapCat)
    },
    async listProducts() {
      const data = check(await sb.from('products').select('*').order('created_at', { ascending: false }))
      return data.map(mapProd)
    },

    // ── Admin: departments ───────────────────────────────────────────
    async saveCategory(cat) {
      const row = { slug: cat.slug, name: cat.name, kind: cat.kind, icon: cat.icon }
      if (cat.id) {
        return mapCat(check(await sb.from('categories').update(row).eq('id', cat.id).select().single()))
      }
      const last = check(await sb.from('categories').select('sort').order('sort', { ascending: false }).limit(1))
      row.sort = (last[0]?.sort || 0) + 1
      return mapCat(check(await sb.from('categories').insert(row).select().single()))
    },
    async deleteCategory(id) {
      const { count, error } = await sb.from('products').select('id', { count: 'exact', head: true }).eq('category_id', id)
      if (error) throw mapError(error)
      if (count) throw fail('category-not-empty')
      check(await sb.from('categories').delete().eq('id', id))
    },
    async reorderCategories(ids) {
      const results = await Promise.all(ids.map((id, i) => sb.from('categories').update({ sort: i + 1 }).eq('id', id)))
      results.forEach(check)
    },

    // ── Admin: products ──────────────────────────────────────────────
    async saveProduct(product) {
      const row = toProdRow(product)
      if (product.id) {
        const before = check(await sb.from('products').select('images').eq('id', product.id).maybeSingle())
        const saved = mapProd(check(await sb.from('products').update(row).eq('id', product.id).select().single()))
        const removed = (before?.images || []).filter((u) => !saved.images.includes(u))
        if (removed.length) await removeFiles(removed)
        return saved
      }
      return mapProd(check(await sb.from('products').insert(row).select().single()))
    },
    async deleteProduct(id) {
      const before = check(await sb.from('products').select('images').eq('id', id).maybeSingle())
      check(await sb.from('products').delete().eq('id', id))
      if (before?.images?.length) await removeFiles(before.images)
    },
    async uploadImage(file) {
      const { blob, type } = await compressImage(file, { maxSize: 1800, quality: 0.82 })
      const ext = { 'image/webp': 'webp', 'image/png': 'png', 'image/gif': 'gif', 'image/svg+xml': 'svg' }[type] || 'jpg'
      const path = `products/${new Date().toISOString().slice(0, 7)}/${uid()}.${ext}`
      const { error } = await sb.storage.from(BUCKET).upload(path, blob, { contentType: type, cacheControl: '31536000', upsert: false })
      if (error) {
        const msg = String(error.message || '').toLowerCase()
        if (msg.includes('bucket not found')) throw fail('bucket-missing', error)
        if (msg.includes('row-level security') || msg.includes('unauthorized') || error.statusCode === '403') throw fail('forbidden', error)
        throw mapError(error)
      }
      return sb.storage.from(BUCKET).getPublicUrl(path).data.publicUrl
    },

    // ── Auth ─────────────────────────────────────────────────────────
    async getSession() {
      const { data } = await sb.auth.getSession()
      return sessionOf(data.session)
    },
    onAuthChange(cb) {
      const { data } = sb.auth.onAuthStateChange((event, session) => {
        if (event === 'INITIAL_SESSION' || event === 'TOKEN_REFRESHED') return
        // Supabase advises not to await other Supabase calls inside this callback.
        setTimeout(async () => cb(await sessionOf(session)), 0)
      })
      return () => data.subscription.unsubscribe()
    },
    async signUp({ email, password, name }) {
      const { data, error } = await sb.auth.signUp({
        email: String(email || '').trim(),
        password,
        options: { data: { name: String(name || '').trim() }, emailRedirectTo: window.location.origin + window.location.pathname },
      })
      if (error) throw mapAuthError(error)
      if (!data.session) {
        // "Confirm email" is on. An existing account comes back without identities.
        if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) throw fail('auth/exists')
        return { session: null, needsConfirm: true }
      }
      return { session: await sessionOf(data.session), needsConfirm: false }
    },
    async signIn({ email, password }) {
      const { data, error } = await sb.auth.signInWithPassword({ email: String(email || '').trim(), password })
      if (error) throw mapAuthError(error)
      return sessionOf(data.session)
    },
    async signOut() {
      const { error } = await sb.auth.signOut()
      if (error) throw mapAuthError(error)
    },
    async updateProfile({ name }) {
      const id = await currentUserId()
      if (!id) throw fail('auth/required')
      check(await sb.from('profiles').update({ name: String(name || '').trim() }).eq('id', id))
      const { data } = await sb.auth.getSession()
      return (await sessionOf(data.session))?.profile
    },

    // ── Favourites ───────────────────────────────────────────────────
    async listFavorites() {
      const id = await currentUserId()
      if (!id) return []
      return check(await sb.from('favorites').select('product_id').eq('user_id', id)).map((r) => r.product_id)
    },
    async setFavorite(productId, on) {
      const id = await currentUserId()
      if (!id) throw fail('auth/required')
      if (on) {
        const { error } = await sb.from('favorites').insert({ user_id: id, product_id: productId })
        if (error && error.code !== '23505') throw mapError(error)
      } else {
        check(await sb.from('favorites').delete().eq('user_id', id).eq('product_id', productId))
      }
    },

    // ── Requests (contact / viewing) ─────────────────────────────────
    async createInquiry(d) {
      const userId = await currentUserId()
      // No .select(): visitors are allowed to send a request, not to read requests.
      const { error } = await sb.from('inquiries').insert({
        product_id: d.productId || null,
        product_title: d.productTitle || null,
        type: d.type || 'question',
        name: d.name,
        email: d.email || null,
        phone: d.phone || null,
        preferred_date: d.preferredDate || null,
        message: d.message || null,
        user_id: userId,
      })
      if (error) throw mapError(error)
    },
    async listInquiries() {
      return check(await sb.from('inquiries').select('*').order('created_at', { ascending: false })).map(mapInquiry)
    },
    async updateInquiry(id, patch) {
      check(await sb.from('inquiries').update({ status: patch.status }).eq('id', id))
    },
    async deleteInquiry(id) {
      check(await sb.from('inquiries').delete().eq('id', id))
    },

    // ── Dashboard helpers ────────────────────────────────────────────
    async countUsers() {
      const { count, error } = await sb.from('profiles').select('id', { count: 'exact', head: true })
      if (error) throw mapError(error)
      return count || 0
    },
    async isEmpty() {
      const { count, error } = await sb.from('categories').select('id', { count: 'exact', head: true })
      if (error) throw mapError(error)
      return !count
    },
    async importSeed() {
      const { categories, products } = buildSeed(uid)
      const taken = new Set(check(await sb.from('categories').select('slug')).map((c) => c.slug))
      check(
        await sb.from('categories').insert(
          categories.map((c) => ({ id: c.id, slug: taken.has(c.slug) ? `${c.slug}-${c.id.slice(0, 4)}` : c.slug, name: c.name, kind: c.kind, icon: c.icon, sort: c.sort })),
        ),
      )
      check(await sb.from('products').insert(products.map((p) => ({ id: p.id, ...toProdRow(p), created_at: p.createdAt }))))
    },
  }
}
