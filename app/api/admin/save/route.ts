import fs from "fs"
import path from "path"
import { NextResponse } from "next/server"
import { adminIsSignedIn } from "@/lib/admin/request"
import { writeContentToDisk } from "@/lib/content/load"
import { contentSchema, type SiteContent } from "@/lib/content/schema"
import { contentToPublishFiles, githubConfigFromEnv, publishToGitHub, warningsForMedia } from "@/lib/github/publish"
import { assertMediaPath } from "@/lib/media"

export const runtime = "nodejs"
export const maxDuration = 60

type MediaInput = { path?: unknown; base64?: unknown }

const SAVED_LIVE = "Saved. The live site updates in about a minute."

export async function POST(request: Request) {
  if (!(await adminIsSignedIn())) {
    return NextResponse.json({ ok: false, error: "Sign in required" }, { status: 401 })
  }

  const body = (await request.json().catch(() => null)) as {
    content?: unknown
    media?: MediaInput[]
    acknowledgeLargeFiles?: boolean
  } | null
  if (!body) return NextResponse.json({ ok: false, error: "Expected JSON" }, { status: 400 })

  const parsed = contentSchema.safeParse(normalizeContent(body.content))
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: "Content failed validation",
        issues: parsed.error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`),
      },
      { status: 400 },
    )
  }

  let media: { path: string; content: Buffer }[] = []
  try {
    media = (body.media ?? []).map((item) => {
      if (typeof item.path !== "string" || typeof item.base64 !== "string") {
        throw new Error("Each upload needs a path and file contents")
      }
      const filePath = assertMediaPath(item.path)
      const content = Buffer.from(item.base64, "base64")
      if (content.length === 0) throw new Error(`${filePath} is empty`)
      return { path: filePath, content }
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid upload"
    return NextResponse.json({ ok: false, error: message }, { status: 400 })
  }

  let warnings: string[] = []
  try {
    warnings = warningsForMedia(media.map((file) => ({ path: file.path, bytes: file.content.length })))
  } catch (error) {
    const message = error instanceof Error ? error.message : "File is too large"
    return NextResponse.json({ ok: false, error: message }, { status: 400 })
  }
  if (warnings.length > 0 && !body.acknowledgeLargeFiles) {
    return NextResponse.json({ ok: false, requiresAcknowledgement: true, warnings }, { status: 409 })
  }

  try {
    const config = githubConfigFromEnv()
    if (config) {
      const result = await publishToGitHub(
        config,
        [...contentToPublishFiles(parsed.data), ...media],
        "Update portfolio content from the admin dashboard",
      )
      return NextResponse.json({ ok: true, message: SAVED_LIVE, warnings, commitSha: result.commitSha, source: "github" })
    }

    if (process.env.NODE_ENV === "production" && process.env.CONTENT_WRITE_MODE !== "local") {
      return NextResponse.json(
        { ok: false, error: "Set GITHUB_TOKEN, GITHUB_REPO, and GITHUB_BRANCH so the dashboard can update main." },
        { status: 500 },
      )
    }

    writeContentToDisk(parsed.data)
    for (const file of media) {
      const destination = path.join(process.cwd(), file.path)
      const publicRoot = path.join(process.cwd(), "public")
      if (!destination.startsWith(publicRoot)) throw new Error("Refusing to write outside public/")
      fs.mkdirSync(path.dirname(destination), { recursive: true })
      fs.writeFileSync(destination, file.content)
    }
    return NextResponse.json({
      ok: true,
      message: "Saved on this machine. In production, a GitHub commit updates the live site in about a minute.",
      warnings,
      source: "local",
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Save failed"
    return NextResponse.json({ ok: false, error: message }, { status: 500 })
  }
}

function normalizeContent(input: unknown): unknown {
  if (!input || typeof input !== "object") return input
  const content = input as SiteContent
  if (!Array.isArray(content.projects)) return content
  return {
    ...content,
    projects: content.projects.map((project) => ({
      ...project,
      liveLink: project.liveLink || null,
      githubLink: project.githubLink && project.githubLink !== "#" ? project.githubLink : null,
      caseStudy: project.caseStudy && project.caseStudy.title ? project.caseStudy : null,
    })),
  }
}
