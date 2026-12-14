import assert from "node:assert/strict"
import test from "node:test"
import { summarize, type AnalyticsEvent } from "../lib/analytics/summary"
import { isBot, referrerHost, safePath } from "../lib/analytics/request"

const day = 24 * 60 * 60 * 1000
const now = Date.UTC(2026, 11, 14, 12)

function event(partial: Partial<AnalyticsEvent> & Pick<AnalyticsEvent, "type" | "at">): AnalyticsEvent {
  return {
    id: partial.id || `${partial.at}-${partial.type}`,
    type: partial.type,
    path: partial.path || "/",
    country: partial.country || "GH",
    city: partial.city || "Accra",
    referrer: partial.referrer || "Direct",
    device: partial.device || "desktop",
    visitorId: partial.visitorId || "visitor-a",
    at: partial.at,
  }
}

test("insights count visits, unique people, CV downloads, and locations", () => {
  const insights = summarize(
    [
      event({ type: "pageview", at: now - day, visitorId: "a", country: "GH", city: "Accra" }),
      event({ type: "pageview", at: now - day, visitorId: "a", path: "/cv", country: "GH", city: "Accra" }),
      event({ type: "cv_download", at: now - day / 2, visitorId: "a", path: "/cv" }),
      event({ type: "pageview", at: now - 2 * day, visitorId: "b", country: "GB", city: "London", referrer: "linkedin.com", device: "mobile" }),
      event({ type: "pageview", at: now - 40 * day, visitorId: "old" }),
    ],
    now,
    30,
  )
  assert.equal(insights.visits, 3)
  assert.equal(insights.uniqueVisitors, 2)
  assert.equal(insights.cvDownloads, 1)
  assert.equal(insights.cvViews, 1)
  assert.equal(insights.locations[0]?.country, "GH")
  assert.equal(insights.locations[0]?.visits, 2)
  assert.equal(insights.referrers.some((row) => row.source === "linkedin.com"), true)
  assert.equal(insights.series.length, 30)
})

test("analytics requests ignore admin paths and bots", () => {
  assert.equal(safePath("/"), "/")
  assert.equal(safePath("/cv"), "/cv")
  assert.equal(safePath("/admin"), null)
  assert.equal(safePath("https://evil.example"), null)
  assert.equal(isBot("Mozilla/5.0 (compatible; Googlebot/2.1)"), true)
  assert.equal(isBot("Mozilla/5.0"), false)
  assert.equal(referrerHost("https://www.linkedin.com/in/jamesackahblay"), "linkedin.com")
  assert.equal(referrerHost(""), "Direct")
})
