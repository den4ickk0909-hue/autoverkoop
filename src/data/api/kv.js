// Small key-value store for demo mode: IndexedDB (room for photos),
// falling back to localStorage, then to memory.
const DB_NAME = 'autoverkoop'
const STORE = 'kv'
const memory = new Map()
let dbPromise = null

function openDb() {
  if (dbPromise) return dbPromise
  dbPromise = new Promise((resolve, reject) => {
    try {
      if (!('indexedDB' in window)) throw new Error('no-indexeddb')
      const req = indexedDB.open(DB_NAME, 1)
      req.onupgradeneeded = () => req.result.createObjectStore(STORE)
      req.onsuccess = () => resolve(req.result)
      req.onerror = () => reject(req.error)
      req.onblocked = () => reject(new Error('indexeddb-blocked'))
    } catch (e) {
      reject(e)
    }
  })
  return dbPromise
}

function idbRequest(mode, fn) {
  return openDb().then(
    (db) =>
      new Promise((resolve, reject) => {
        const tx = db.transaction(STORE, mode)
        const req = fn(tx.objectStore(STORE))
        tx.oncomplete = () => resolve(req.result)
        tx.onerror = () => reject(tx.error)
        tx.onabort = () => reject(tx.error)
      }),
  )
}

export async function kvGet(key) {
  try {
    return await idbRequest('readonly', (s) => s.get(key))
  } catch {
    try {
      const v = localStorage.getItem('av.' + key)
      return v ? JSON.parse(v) : memory.get(key)
    } catch {
      return memory.get(key)
    }
  }
}

export async function kvSet(key, value) {
  memory.set(key, value)
  try {
    await idbRequest('readwrite', (s) => s.put(value, key))
  } catch {
    try {
      localStorage.setItem('av.' + key, JSON.stringify(value))
    } catch {
      /* memory only */
    }
  }
}

export async function kvDel(key) {
  memory.delete(key)
  try {
    await idbRequest('readwrite', (s) => s.delete(key))
  } catch {
    try { localStorage.removeItem('av.' + key) } catch { /* ignore */ }
  }
}
