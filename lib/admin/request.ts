import { cookies } from "next/headers"
import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth/session"

export async function adminIsSignedIn() {
  const secret = process.env.ADMIN_SESSION_SECRET || ""
  const token = (await cookies()).get(SESSION_COOKIE)?.value
  return verifySessionToken(token, secret)
}

export function clientKey(request: Request) {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local"
}
