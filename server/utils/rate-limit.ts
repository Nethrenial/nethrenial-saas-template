import type { H3Event } from 'h3'

interface RateLimitEntry {
  count: number
  resetAt: number
}

const store = new Map<string, RateLimitEntry>()

// Clean up expired entries periodically
setInterval(() => {
  const now = Date.now()
  for (const [key, entry] of store) {
    if (now > entry.resetAt) {
      store.delete(key)
    }
  }
}, 60_000)

function getClientIp(event: H3Event): string {
  const xForwardedFor = getHeader(event, 'x-forwarded-for')
  if (xForwardedFor) {
    return xForwardedFor.split(',')[0]?.trim() || 'unknown'
  }
  return getRequestIP(event) || 'unknown'
}

/**
 * Simple in-memory rate limiter.
 * Configure per-endpoint limits.
 */
export function checkRateLimit(
  event: H3Event,
  options: { maxRequests: number; windowMs: number } = {
    maxRequests: 5,
    windowMs: 60_000,
  },
): void {
  const ip = getClientIp(event)
  const path = getRequestURL(event).pathname
  const key = `${ip}:${path}`

  const now = Date.now()
  const entry = store.get(key)

  if (!entry || now > entry.resetAt) {
    store.set(key, { count: 1, resetAt: now + options.windowMs })
    return
  }

  entry.count++

  if (entry.count > options.maxRequests) {
    throw createError({
      statusCode: 429,
      statusMessage: 'Too many requests. Please try again later.',
    })
  }
}
