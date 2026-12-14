import { NextResponse, type NextRequest } from "next/server"
import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth/session"

function withRobots(response: NextResponse) {
  response.headers.set("X-Robots-Tag", "noindex, nofollow")
  return response
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  if (pathname === "/admin/login") return withRobots(NextResponse.next())

  const secret = process.env.ADMIN_SESSION_SECRET || ""
  const token = request.cookies.get(SESSION_COOKIE)?.value
  const signedIn = await verifySessionToken(token, secret)
  if (signedIn) return withRobots(NextResponse.next())

  const url = request.nextUrl.clone()
  url.pathname = "/admin/login"
  url.search = ""
  return withRobots(NextResponse.redirect(url))
}

export const config = {
  matcher: ["/admin/:path*"],
}
