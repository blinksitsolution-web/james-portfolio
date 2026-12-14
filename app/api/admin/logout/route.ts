import { NextResponse } from "next/server"
import { adminIsSignedIn } from "@/lib/admin/request"
import { SESSION_COOKIE, requestIsSecure, sessionCookieOptions } from "@/lib/auth/session"

export async function POST(request: Request) {
  if (!(await adminIsSignedIn())) {
    return NextResponse.json({ ok: false, error: "Sign in required" }, { status: 401 })
  }
  const response = NextResponse.json({ ok: true })
  response.cookies.set(SESSION_COOKIE, "", { ...sessionCookieOptions(requestIsSecure(request)), maxAge: 0 })
  return response
}
