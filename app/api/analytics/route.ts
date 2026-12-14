import { NextResponse } from "next/server"
import { randomUUID } from "crypto"
import { locationFrom, deviceFromUserAgent, isBot, referrerHost, safePath, VISITOR_COOKIE, visitorIdFrom } from "@/lib/analytics/request"
import { recordEvent } from "@/lib/analytics/store"
import { requestIsSecure } from "@/lib/auth/session"
import { hitRateLimit } from "@/lib/auth/rate-limit"
import { clientKey } from "@/lib/admin/request"

export const runtime = "nodejs"

export async function POST(request: Request) {
  if (isBot(request.headers.get("user-agent"))) return NextResponse.json({ ok: true, ignored: true })
  const limit = hitRateLimit(`analytics:${clientKey(request)}`, 60, 10 * 60 * 1000)
  if (!limit.allowed) return NextResponse.json({ ok: false }, { status: 429 })

  const body = (await request.json().catch(() => null)) as { type?: unknown; path?: unknown; referrer?: unknown } | null
  const type = body?.type === "cv_download" ? "cv_download" : body?.type === "pageview" ? "pageview" : null
  const path = safePath(body?.path)
  const referrer = referrerHost(typeof body?.referrer === "string" ? body.referrer : request.headers.get("referer"))
  if (!type || !path) return NextResponse.json({ ok: false }, { status: 400 })

  const visitor = visitorIdFrom(request)
  const place = locationFrom(request)
  await recordEvent({
    id: randomUUID(),
    type,
    path,
    country: place.country,
    city: place.city,
    referrer,
    device: deviceFromUserAgent(request.headers.get("user-agent")),
    visitorId: visitor.id,
    at: Date.now(),
  })

  const response = NextResponse.json({ ok: true })
  if (visitor.fresh) {
    response.cookies.set(VISITOR_COOKIE, visitor.id, {
      httpOnly: true,
      sameSite: "lax",
      secure: requestIsSecure(request),
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
    })
  }
  return response
}
