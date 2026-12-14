import { NextResponse } from "next/server"
import { adminIsSignedIn } from "@/lib/admin/request"
import { loadContentFromDisk } from "@/lib/content/load"
import { contentSchema } from "@/lib/content/schema"
import { githubConfigFromEnv, readContentFromGitHub } from "@/lib/github/publish"

export async function GET() {
  if (!(await adminIsSignedIn())) {
    return NextResponse.json({ ok: false, error: "Sign in required" }, { status: 401 })
  }

  try {
    const config = githubConfigFromEnv()
    if (config) {
      const content = contentSchema.parse(await readContentFromGitHub(config))
      return NextResponse.json({ ok: true, content, source: "github" })
    }
    return NextResponse.json({ ok: true, content: loadContentFromDisk(), source: "local" })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to load content"
    return NextResponse.json({ ok: false, error: message }, { status: 500 })
  }
}
