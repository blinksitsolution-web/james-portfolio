export const SESSION_COOKIE = "admin_session"

const textEncoder = new TextEncoder()

function bytesToBase64Url(bytes: Uint8Array) {
  let binary = ""
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]!)
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/g, "")
}

function base64UrlToBytes(value: string) {
  const pad = value.length % 4 === 0 ? "" : "=".repeat(4 - (value.length % 4))
  const binary = atob(value.replaceAll("-", "+").replaceAll("_", "/") + pad)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return bytes
}

function timingEqual(a: string, b: string) {
  const left = textEncoder.encode(a)
  const right = textEncoder.encode(b)
  if (left.length !== right.length) return false
  let diff = 0
  for (let i = 0; i < left.length; i++) diff |= left[i]! ^ right[i]!
  return diff === 0
}

async function signPayload(secret: string, payload: string) {
  const key = await crypto.subtle.importKey("raw", textEncoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, [
    "sign",
  ])
  const signature = await crypto.subtle.sign("HMAC", key, textEncoder.encode(payload))
  return bytesToBase64Url(new Uint8Array(signature))
}

export async function createSessionToken(secret: string, now = Date.now(), ttlMs = 7 * 24 * 60 * 60 * 1000) {
  if (!secret) throw new Error("ADMIN_SESSION_SECRET is not set")
  const payload = bytesToBase64Url(textEncoder.encode(JSON.stringify({ exp: now + ttlMs })))
  const signature = await signPayload(secret, payload)
  return `${payload}.${signature}`
}

export async function verifySessionToken(token: string | undefined, secret: string, now = Date.now()) {
  if (!token || !secret) return false
  const parts = token.split(".")
  if (parts.length !== 2) return false
  const [payload, signature] = parts
  if (!payload || !signature) return false
  const expected = await signPayload(secret, payload)
  if (!timingEqual(signature, expected)) return false
  try {
    const decoded = JSON.parse(new TextDecoder().decode(base64UrlToBytes(payload))) as { exp?: unknown }
    return typeof decoded.exp === "number" && decoded.exp > now
  } catch {
    return false
  }
}

export function sessionCookieOptions(secure: boolean) {
  return {
    httpOnly: true,
    secure,
    sameSite: "lax" as const,
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  }
}

export function requestIsSecure(request: Request) {
  const forwarded = request.headers.get("x-forwarded-proto")
  if (forwarded) return forwarded.split(",")[0]?.trim() === "https"
  return new URL(request.url).protocol === "https:"
}
