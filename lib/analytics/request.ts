import { randomBytes } from "crypto"

export const VISITOR_COOKIE = "portfolio_vid"

const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|wget|curl|python-requests/i

export function isBot(userAgent: string | null) {
  return Boolean(userAgent && BOT.test(userAgent))
}

export function deviceFromUserAgent(userAgent: string | null): "mobile" | "desktop" {
  return /mobile|android|iphone|ipad/i.test(userAgent || "") ? "mobile" : "desktop"
}

export function referrerHost(referrer: string | null) {
  if (!referrer) return "Direct"
  try {
    const host = new URL(referrer).hostname.replace(/^www\./, "")
    return host.slice(0, 80) || "Direct"
  } catch {
    return "Direct"
  }
}

export function locationFrom(request: Request) {
  if (request.headers.get("dnt") === "1" || request.headers.get("sec-gpc") === "1") {
    return { country: "Private", city: "" }
  }
  const country = (request.headers.get("x-vercel-ip-country") || "").trim()
  const city = decodeURIComponent(request.headers.get("x-vercel-ip-city") || "").trim()
  return {
    country: country || "Unknown",
    city: city.slice(0, 80),
  }
}

export function visitorIdFrom(request: Request) {
  const existing = readCookie(request, VISITOR_COOKIE)
  if (existing && /^[a-f0-9]{16,64}$/i.test(existing)) return { id: existing, fresh: false }
  return { id: randomBytes(16).toString("hex"), fresh: true }
}

export function safePath(value: unknown) {
  if (typeof value !== "string") return null
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("..")) return null
  if (value.startsWith("/admin") || value.startsWith("/api")) return null
  return value.slice(0, 120)
}

function readCookie(request: Request, name: string) {
  const header = request.headers.get("cookie") || ""
  for (const part of header.split(";")) {
    const [key, ...rest] = part.trim().split("=")
    if (key === name) return decodeURIComponent(rest.join("="))
  }
  return ""
}
