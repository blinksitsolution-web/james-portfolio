import { NextResponse } from "next/server"
import { adminIsSignedIn } from "@/lib/admin/request"
import { summarize } from "@/lib/analytics/summary"
import { readEvents } from "@/lib/analytics/store"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function GET(request: Request) {
  if (!(await adminIsSignedIn())) {
    return NextResponse.json({ ok: false, error: "Sign in required" }, { status: 401 })
  }
  const daysParam = Number(new URL(request.url).searchParams.get("days") || "30")
  const days = daysParam === 7 || daysParam === 90 ? daysParam : 30
  const snapshot = await readEvents()
  return NextResponse.json({
    ok: true,
    insights: summarize(snapshot.events, Date.now(), days),
    durable: snapshot.durable,
    storage: snapshot.storage,
  })
}
