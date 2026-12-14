// Runtime settings come from public/config.js (window.AUTOVERKOOP_CONFIG),
// so keys can be changed on GitHub without touching the source code.
const raw = (typeof window !== 'undefined' && window.AUTOVERKOOP_CONFIG) || {}

export const config = {
  supabaseUrl: String(raw.supabaseUrl || '').trim().replace(/\/+$/, ''),
  supabaseKey: String(raw.supabaseKey || raw.supabaseAnonKey || '').trim(),
  company: {
    name: 'AutoVerkoop',
    phone: '',
    whatsapp: '',
    email: '',
    address: '',
    hours: '',
    ...(raw.company || {}),
  },
}

export const isCloud =
  /^https:\/\/[^/]+/.test(config.supabaseUrl) && config.supabaseKey.length > 20

// A secret key in the browser would bypass all security rules — refuse it.
export const keyLooksSecret =
  /^sb_secret_/.test(config.supabaseKey) || /service_role/.test(decodeJwtRole(config.supabaseKey))

function decodeJwtRole(key) {
  try {
    const part = key.split('.')[1]
    if (!part) return ''
    const json = JSON.parse(atob(part.replace(/-/g, '+').replace(/_/g, '/')))
    return json.role || ''
  } catch {
    return ''
  }
}
