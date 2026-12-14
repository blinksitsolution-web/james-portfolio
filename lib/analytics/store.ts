import fs from "fs"
import path from "path"
import type { AnalyticsEvent } from "@/lib/analytics/summary"

const MAX_EVENTS = 8000
const memory: { events: AnalyticsEvent[] } = { events: [] }
let queue: Promise<void> = Promise.resolve()

export type AnalyticsSnapshot = {
  events: AnalyticsEvent[]
  durable: boolean
  storage: "redis" | "file" | "memory"
}

export async function recordEvent(event: AnalyticsEvent) {
  const run = queue.then(() => append(event))
  queue = run.then(
    () => undefined,
    () => undefined,
  )
  await run
}

export async function readEvents(): Promise<AnalyticsSnapshot> {
  const loaded = await load()
  return loaded
}

async function append(event: AnalyticsEvent) {
  const current = await load()
  current.events.push(event)
  if (current.events.length > MAX_EVENTS) current.events.splice(0, current.events.length - MAX_EVENTS)
  await persist(current)
}

async function load(): Promise<AnalyticsSnapshot> {
  const redis = redisConfig()
  if (redis) {
    const raw = await redisCommand(redis, ["GET", "portfolio-analytics"])
    const events = parseEvents(typeof raw === "string" ? raw : "")
    return { events, durable: true, storage: "redis" }
  }
  const file = analyticsFile()
  if (fs.existsSync(file)) {
    return { events: parseEvents(fs.readFileSync(file, "utf8")), durable: true, storage: "file" }
  }
  return { events: memory.events.slice(), durable: false, storage: "memory" }
}

async function persist(snapshot: AnalyticsSnapshot) {
  const body = JSON.stringify({ events: snapshot.events })
  const redis = redisConfig()
  if (redis) {
    await redisCommand(redis, ["SET", "portfolio-analytics", body])
    return
  }
  const file = analyticsFile()
  try {
    fs.mkdirSync(path.dirname(file), { recursive: true })
    fs.writeFileSync(file, body)
    snapshot.durable = true
    snapshot.storage = "file"
  } catch {
    memory.events = snapshot.events.slice()
  }
}

function parseEvents(raw: string): AnalyticsEvent[] {
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw) as { events?: AnalyticsEvent[] }
    return Array.isArray(parsed.events) ? parsed.events : []
  } catch {
    return []
  }
}

function analyticsFile() {
  return path.join(process.cwd(), "data", "analytics.json")
}

function redisConfig() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN
  if (!url || !token) return null
  return { url, token }
}

async function redisCommand(config: { url: string; token: string }, command: string[]) {
  const response = await fetch(config.url, {
    method: "POST",
    headers: { Authorization: `Bearer ${config.token}`, "Content-Type": "application/json" },
    body: JSON.stringify(command),
  })
  if (!response.ok) throw new Error(`Analytics store failed (${response.status})`)
  const body = (await response.json()) as { result?: unknown }
  return body.result
}
