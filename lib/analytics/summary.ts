export type AnalyticsEvent = {
  id: string
  type: "pageview" | "cv_download"
  path: string
  country: string
  city: string
  referrer: string
  device: "mobile" | "desktop"
  visitorId: string
  at: number
}

export type Insights = {
  days: number
  visits: number
  uniqueVisitors: number
  cvDownloads: number
  cvViews: number
  visitsDelta: number
  uniqueDelta: number
  cvDownloadsDelta: number
  series: { date: string; label: string; visits: number }[]
  locations: { country: string; city: string; visits: number }[]
  referrers: { source: string; visits: number }[]
  devices: { device: "mobile" | "desktop"; visits: number }[]
  recent: AnalyticsEvent[]
}

const DAY = 24 * 60 * 60 * 1000

export function summarize(events: AnalyticsEvent[], now: number, days: number): Insights {
  const windowMs = days * DAY
  const current = events.filter((event) => event.at > now - windowMs && event.at <= now)
  const previous = events.filter((event) => event.at > now - windowMs * 2 && event.at <= now - windowMs)
  const pageviews = current.filter((event) => event.type === "pageview")
  const previousViews = previous.filter((event) => event.type === "pageview")

  return {
    days,
    visits: pageviews.length,
    uniqueVisitors: unique(pageviews),
    cvDownloads: current.filter((event) => event.type === "cv_download").length,
    cvViews: pageviews.filter((event) => event.path === "/cv" || event.path.startsWith("/cv/")).length,
    visitsDelta: pageviews.length - previousViews.length,
    uniqueDelta: unique(pageviews) - unique(previousViews),
    cvDownloadsDelta:
      current.filter((event) => event.type === "cv_download").length -
      previous.filter((event) => event.type === "cv_download").length,
    series: series(pageviews, now, days),
    locations: ranked(pageviews, (event) => `${event.country}|||${event.city}`).map((row) => {
      const [country, city] = row.key.split("|||")
      return { country: country || "Unknown", city: city || "", visits: row.visits }
    }),
    referrers: ranked(pageviews, (event) => event.referrer || "Direct").map((row) => ({
      source: row.key,
      visits: row.visits,
    })),
    devices: (["desktop", "mobile"] as const)
      .map((device) => ({ device, visits: pageviews.filter((event) => event.device === device).length }))
      .filter((row) => row.visits > 0),
    recent: current.slice().sort((a, b) => b.at - a.at).slice(0, 12),
  }
}

function unique(events: AnalyticsEvent[]) {
  return new Set(events.map((event) => event.visitorId)).size
}

function series(events: AnalyticsEvent[], now: number, days: number) {
  const points: { date: string; label: string; visits: number }[] = []
  const end = new Date(now)
  end.setUTCHours(0, 0, 0, 0)
  for (let offset = days - 1; offset >= 0; offset--) {
    const day = new Date(end.getTime() - offset * DAY)
    const next = day.getTime() + DAY
    const label = day.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" })
    points.push({
      date: day.toISOString().slice(0, 10),
      label,
      visits: events.filter((event) => event.at >= day.getTime() && event.at < next).length,
    })
  }
  return points
}

function ranked(events: AnalyticsEvent[], keyOf: (event: AnalyticsEvent) => string) {
  const counts = new Map<string, number>()
  for (const event of events) {
    const key = keyOf(event) || "Unknown"
    counts.set(key, (counts.get(key) || 0) + 1)
  }
  return [...counts.entries()]
    .map(([key, visits]) => ({ key, visits }))
    .sort((a, b) => b.visits - a.visits)
    .slice(0, 8)
}
