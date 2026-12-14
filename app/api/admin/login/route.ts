import { NextResponse } from "next/server"
import { clientKey } from "@/lib/admin/request"
import { passwordsMatch } from "@/lib/auth/password"
import { checkRateLimit, clearRateLimit, recordFailure } from "@/lib/auth/rate-limit"
import { SESSION_COOKIE, createSessionToken, requestIsSecure, sessionCookieOptions } from "@/lib/auth/session"

export async function POST(request: Request) {
  const key = `login:${clientKey(request)}`
  const limit = checkRateLimit(key)
  if (!limit.allowed) {
    return NextResponse.json({ ok: false, error: "Too many attempts. Try again later." }, { status: 429 })
  }

  const body = (await request.json().catch(() => ({}))) as { password?: unknown }
  const password = typeof body.password === "string" ? body.password : ""
  const expected = process.env.ADMIN_PASSWORD
  const secret = process.env.ADMIN_SESSION_SECRET
  if (!expected || !secret) {
    return NextResponse.json({ ok: false, error: "Admin login is not configured" }, { status: 500 })
  }
  if (!passwordsMatch(password, expected)) {
    recordFailure(key)
    return NextResponse.json({ ok: false, error: "Incorrect password" }, { status: 401 })
  }

  clearRateLimit(key)
  const response = NextResponse.json({ ok: true })
  response.cookies.set(SESSION_COOKIE, await createSessionToken(secret), sessionCookieOptions(requestIsSecure(request)))
  return response
}
