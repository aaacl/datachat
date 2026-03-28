/**
 * Limiteur simple en mémoire pour les routes /api/demo/* (max 20 requêtes / IP / heure).
 */

const WINDOW_MS = 60 * 60 * 1000
const MAX_PER_WINDOW = 20

const buckets = new Map<string, { count: number; resetAt: number }>()

export function getClientIp(request: Request): string {
  const fwd = request.headers.get('x-forwarded-for')
  if (fwd) {
    const first = fwd.split(',')[0]?.trim()
    if (first) return first
  }
  return request.headers.get('x-real-ip') ?? 'unknown'
}

export function consumeDemoRateLimit(ip: string): { ok: true } | { ok: false; retryAfterSec: number } {
  const now = Date.now()
  let b = buckets.get(ip)
  if (!b || now > b.resetAt) {
    b = { count: 0, resetAt: now + WINDOW_MS }
    buckets.set(ip, b)
  }
  if (b.count >= MAX_PER_WINDOW) {
    return { ok: false, retryAfterSec: Math.max(1, Math.ceil((b.resetAt - now) / 1000)) }
  }
  b.count += 1
  return { ok: true }
}
