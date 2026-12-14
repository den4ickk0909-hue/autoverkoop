// Picks the backend: Supabase when keys are set in public/config.js, otherwise demo mode.
import { config, isCloud, keyLooksSecret } from '../../lib/config.js'

let pending = null

// One backend per page load (React StrictMode runs effects twice during `npm run dev`).
export function createApi() {
  if (!pending) pending = pick()
  return pending
}

async function pick() {
  if (isCloud && !keyLooksSecret) {
    try {
      const { createSupabaseApi } = await import('./supabase.js')
      const api = await createSupabaseApi(config)
      await api.listCategories() // fails fast if URL, key or tables are wrong
      return api
    } catch (error) {
      console.error('[AutoVerkoop] Supabase is not reachable or not set up — falling back to demo mode.', error)
      const api = await demo()
      api.cloudError = error?.code || error?.message || 'error'
      return api
    }
  }
  const api = await demo()
  if (keyLooksSecret) api.cloudError = 'secret-key'
  return api
}

async function demo() {
  const { createDemoApi } = await import('./demo.js')
  return createDemoApi()
}
