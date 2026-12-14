"use client"

import { useEffect, useState } from "react"
import type { Insights } from "@/lib/analytics/summary"

type Payload = {
  ok: boolean
  insights: Insights
  durable: boolean
  storage: "redis" | "file" | "memory"
  error?: string
}

const RANGES = [7, 30, 90] as const

export default function Overview({ onUnauthorized }: { onUnauthorized: () => void }) {
  const [days, setDays] = useState<(typeof RANGES)[number]>(30)
  const [payload, setPayload] = useState<Payload | null>(null)
  const [error, setError] = useState("")

  useEffect(() => {
    let cancelled = false
    async function load() {
      const response = await fetch(`/api/admin/insights?days=${days}`)
      if (response.status === 401) {
        onUnauthorized()
        return
      }
      const body = (await response.json()) as Payload
      if (cancelled) return
      if (!response.ok) {
        setError(body.error || "Could not load insights")
        return
      }
      setPayload(body)
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [days, onUnauthorized])

  const insights = payload?.insights

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Overview</h1>
          <p className="mt-1 text-sm text-zinc-400">Visits, CV downloads, and where readers are opening the site from.</p>
        </div>
        <div className="inline-flex rounded-lg border border-white/10 bg-black/40 p-1">
          {RANGES.map((range) => (
            <button
              key={range}
              type="button"
              onClick={() => setDays(range)}
              className={`rounded-md px-3 py-1.5 text-sm ${days === range ? "bg-white text-black" : "text-zinc-400 hover:text-white"}`}
            >
              {range}d
            </button>
          ))}
        </div>
      </div>

      {error && <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm">{error}</p>}
      {!insights ? (
        <p className="text-sm text-zinc-500">Loading insights…</p>
      ) : (
        <>
          <section className="grid overflow-hidden rounded-xl border border-white/10 bg-[#111] sm:grid-cols-2 xl:grid-cols-4">
            <Metric label="Visits" value={insights.visits} delta={insights.visitsDelta} days={days} />
            <Metric label="Unique visitors" value={insights.uniqueVisitors} delta={insights.uniqueDelta} days={days} />
            <Metric label="CV downloads" value={insights.cvDownloads} delta={insights.cvDownloadsDelta} days={days} />
            <Metric label="CV page views" value={insights.cvViews} delta={null} days={days} />
          </section>

          <section className="rounded-xl border border-white/10 bg-[#111] p-5">
            <div className="mb-4 flex items-baseline justify-between">
              <h2 className="text-sm font-medium text-zinc-300">Visits</h2>
              <p className="text-xs text-zinc-500">Each day in the last {days} days</p>
            </div>
            <VisitChart points={insights.series} />
          </section>

          <section className="grid gap-4 lg:grid-cols-2">
            <RankCard title="Visitor locations" empty="No location yet. Vercel adds country and city when the live site is visited." rows={insights.locations.map((row) => ({ label: placeLabel(row.country, row.city), value: row.visits }))} />
            <RankCard title="Traffic sources" empty="Direct visits show up once someone opens the site." rows={insights.referrers.map((row) => ({ label: row.source, value: row.visits }))} />
          </section>

          <section className="grid gap-4 lg:grid-cols-[1fr_280px]">
            <div className="rounded-xl border border-white/10 bg-[#111]">
              <div className="border-b border-white/10 px-5 py-3">
                <h2 className="text-sm font-medium text-zinc-300">Recent activity</h2>
              </div>
              {insights.recent.length === 0 ? (
                <p className="px-5 py-8 text-sm text-zinc-500">Nothing recorded in this range. Open the portfolio, then print the CV, and the counts will appear here.</p>
              ) : (
                <ul className="divide-y divide-white/5">
                  {insights.recent.map((event) => (
                    <li key={event.id} className="flex items-center justify-between gap-3 px-5 py-3 text-sm">
                      <div>
                        <p className="font-medium">{event.type === "cv_download" ? "CV downloaded" : "Page view"}</p>
                        <p className="text-xs text-zinc-500">{event.path} · {placeLabel(event.country, event.city)}</p>
                      </div>
                      <time className="shrink-0 text-xs text-zinc-500">{formatTime(event.at)}</time>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="rounded-xl border border-white/10 bg-[#111] p-5">
              <h2 className="text-sm font-medium text-zinc-300">Devices</h2>
              <div className="mt-4 space-y-3">
                {insights.devices.length === 0 && <p className="text-sm text-zinc-500">No device data yet.</p>}
                {insights.devices.map((row) => (
                  <div key={row.device} className="flex items-center justify-between text-sm">
                    <span className="capitalize">{row.device}</span>
                    <span className="tabular-nums text-zinc-300">{row.visits}</span>
                  </div>
                ))}
              </div>
              {payload && !payload.durable && (
                <p className="mt-6 text-xs leading-relaxed text-zinc-500">
                  These counts are stored on this machine. On Vercel, add a Redis store and set KV_REST_API_URL and KV_REST_API_TOKEN so they survive a new deployment.
                </p>
              )}
            </div>
          </section>
        </>
      )}
    </div>
  )
}

function Metric({ label, value, delta, days }: { label: string; value: number; delta: number | null; days: number }) {
  const up = (delta ?? 0) > 0
  const down = (delta ?? 0) < 0
  return (
    <div className="border-white/10 px-5 py-4 sm:border-r sm:last:border-r-0 xl:[&:nth-child(2)]:border-r">
      <p className="text-[13px] text-zinc-400">{label}</p>
      <p className="mt-2 text-3xl font-semibold tabular-nums tracking-tight">{value.toLocaleString("en-GB")}</p>
      {delta === null ? (
        <p className="mt-2 text-xs text-zinc-500">In the last {days} days</p>
      ) : (
        <p className={`mt-2 text-xs ${up ? "text-emerald-400" : down ? "text-zinc-400" : "text-zinc-500"}`}>
          {delta > 0 ? `+${delta}` : delta} vs previous {days} days
        </p>
      )}
    </div>
  )
}

function VisitChart({ points }: { points: Insights["series"] }) {
  const width = 640
  const height = 180
  const max = Math.max(1, ...points.map((point) => point.visits))
  const step = points.length > 1 ? width / (points.length - 1) : width
  const coords = points.map((point, index) => {
    const x = index * step
    const y = height - 12 - (point.visits / max) * (height - 28)
    return { x, y, ...point }
  })
  const line = coords.map((point, index) => `${index === 0 ? "M" : "L"}${point.x.toFixed(1)},${point.y.toFixed(1)}`).join(" ")
  const area = `${line} L${width},${height} L0,${height} Z`
  const labels = coords.filter((_, index) => index % Math.ceil(points.length / 6) === 0 || index === points.length - 1)

  return (
    <div>
      <svg viewBox={`0 0 ${width} ${height}`} className="h-48 w-full" role="img" aria-label="Visits by day">
        <defs>
          <linearGradient id="visit-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="hsl(25 95% 53%)" stopOpacity="0.35" />
            <stop offset="100%" stopColor="hsl(25 95% 53%)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((ratio) => (
          <line key={ratio} x1="0" x2={width} y1={height * ratio} y2={height * ratio} stroke="rgba(255,255,255,0.06)" />
        ))}
        <path d={area} fill="url(#visit-fill)" />
        <path d={line} fill="none" stroke="hsl(25 95% 53%)" strokeWidth="2" />
      </svg>
      <div className="mt-2 flex justify-between text-[11px] text-zinc-500">
        {labels.map((point) => (
          <span key={point.date}>{point.label}</span>
        ))}
      </div>
    </div>
  )
}

function RankCard({ title, rows, empty }: { title: string; rows: { label: string; value: number }[]; empty: string }) {
  const max = Math.max(1, ...rows.map((row) => row.value))
  return (
    <div className="rounded-xl border border-white/10 bg-[#111] p-5">
      <h2 className="text-sm font-medium text-zinc-300">{title}</h2>
      {rows.length === 0 ? (
        <p className="mt-4 text-sm text-zinc-500">{empty}</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {rows.map((row) => (
            <li key={row.label}>
              <div className="mb-1 flex justify-between gap-3 text-sm">
                <span className="truncate">{row.label}</span>
                <span className="tabular-nums text-zinc-400">{row.value}</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-white/5">
                <div className="h-full rounded-full bg-primary" style={{ width: `${(row.value / max) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function placeLabel(country: string, city: string) {
  const name = countryName(country)
  if (!city) return name
  return `${city}, ${name}`
}

function countryName(code: string) {
  if (!code || code === "Unknown" || code === "Private") return code || "Unknown"
  try {
    return new Intl.DisplayNames(["en"], { type: "region" }).of(code) || code
  } catch {
    return code
  }
}

function formatTime(at: number) {
  return new Date(at).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })
}
