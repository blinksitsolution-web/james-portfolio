type Bucket = { fails: number; resetAt: number }

const buckets = new Map<string, Bucket>()

export function checkRateLimit(key: string, limit = 5, windowMs = 15 * 60 * 1000, now = Date.now()) {
  const existing = buckets.get(key)
  if (!existing || now > existing.resetAt) {
    buckets.set(key, { fails: 0, resetAt: now + windowMs })
    return { allowed: true, remaining: limit }
  }
  if (existing.fails >= limit) {
    return { allowed: false, remaining: 0, retryAt: existing.resetAt }
  }
  return { allowed: true, remaining: limit - existing.fails }
}

export function recordFailure(key: string) {
  const bucket = buckets.get(key)
  if (bucket) bucket.fails += 1
}

export function clearRateLimit(key: string) {
  buckets.delete(key)
}

export function resetRateLimits() {
  buckets.clear()
}

export function hitRateLimit(key: string, limit = 60, windowMs = 10 * 60 * 1000, now = Date.now()) {
  const gate = checkRateLimit(key, limit, windowMs, now)
  if (!gate.allowed) return gate
  recordFailure(key)
  return { ...gate, remaining: Math.max(0, gate.remaining - 1) }
}
