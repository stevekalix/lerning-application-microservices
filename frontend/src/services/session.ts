import { readUser } from '../utils/token'

const storageKey = 'lms_token'
function stored() {
  try { return localStorage.getItem(storageKey) } catch { return null }
}

let token = stored()
let user = readUser(token)
const listeners = new Set<() => void>()

function update(value: string | null) {
  token = value
  user = readUser(value)
  listeners.forEach(fn => fn())
}

export const session = {
  getUser: () => user,
  getToken: () => user && user.expiresAt > Date.now() ? token : null,
  subscribe(fn: () => void) {
    listeners.add(fn)
    return () => { listeners.delete(fn) }
  },
  start(value: string) {
    if (!readUser(value)) throw new Error('Invalid authentication response')
    try { localStorage.setItem(storageKey, value) } catch { /* Memory-only session */ }
    update(value)
  },
  end() {
    try { localStorage.removeItem(storageKey) } catch { /* Storage blocked */ }
    update(null)
  },
  sync(event: StorageEvent) {
    if (event.key === storageKey || event.key === null) update(stored())
  },
}
