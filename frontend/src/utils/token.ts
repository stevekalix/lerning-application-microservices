import type { User } from '../types/auth'

// Display and routing only. The services verify the signature and enforce access.
export function readUser(token: string | null, now = Date.now()): User | null {
  if (!token) return null
  try {
    const parts = token.split('.')
    if (parts.length !== 3 || parts.some(part => !part)) return null
    const decoded = atob(parts[1].replace(/-/g, '+').replace(/_/g, '/'))
    const bytes = Uint8Array.from(decoded, c => c.charCodeAt(0))
    const { sub, email, role, exp, demo, name } = JSON.parse(new TextDecoder().decode(bytes))
    const id = Number(sub)
    if (typeof sub !== 'string' || !/^\d+$/.test(sub) || !Number.isSafeInteger(id) || id < 1 ||
        typeof email !== 'string' || !email.includes('@') ||
        !['STUDENT', 'ADMIN'].includes(role) || !Number.isSafeInteger(exp) || exp * 1000 <= now) return null
    return { id, email, role, expiresAt: exp * 1000, ...(demo === true && { demo: true }),
      ...(typeof name === 'string' && name.trim() && { name }) }
  } catch {
    return null
  }
}
