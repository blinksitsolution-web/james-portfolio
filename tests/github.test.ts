import assert from "node:assert/strict"
import test from "node:test"
import { contentToPublishFiles, publishToGitHub } from "../lib/github/publish"
import { assertSafeRepoPath, mediaWarning } from "../lib/media"
import { contentSchema } from "../lib/content/schema"
import fs from "node:fs"
import path from "node:path"

test("publisher commits content through the GitHub git data API", async () => {
  const calls: { url: string; method: string; body?: any; auth?: string }[] = []
  const fetchImpl: typeof fetch = async (input, init) => {
    const url = String(input)
    const method = init?.method || "GET"
    const headers = new Headers(init?.headers)
    const body = init?.body ? JSON.parse(String(init.body)) : undefined
    calls.push({ url, method, body, auth: headers.get("authorization") || undefined })
    const json = (value: unknown, status = 200) =>
      new Response(JSON.stringify(value), { status, headers: { "Content-Type": "application/json" } })
    if (url.includes("/git/ref/")) return json({ object: { sha: "parent-sha" } })
    if (url.includes("/git/commits/parent-sha")) return json({ tree: { sha: "base-tree" } })
    if (url.endsWith("/git/blobs")) return json({ sha: `blob-${calls.length}` })
    if (url.endsWith("/git/trees")) return json({ sha: "tree-sha" })
    if (url.endsWith("/git/commits")) return json({ sha: "new-commit" })
    if (url.includes("/git/refs/")) return json({ ref: "refs/heads/main" })
    return json({ message: "unexpected" }, 500)
  }

  const content = contentSchema.parse({
    site: JSON.parse(fs.readFileSync(path.join(import.meta.dirname, "../content/site.json"), "utf8")),
    experience: JSON.parse(fs.readFileSync(path.join(import.meta.dirname, "../content/experience.json"), "utf8")),
    education: JSON.parse(fs.readFileSync(path.join(import.meta.dirname, "../content/education.json"), "utf8")),
    skills: JSON.parse(fs.readFileSync(path.join(import.meta.dirname, "../content/skills.json"), "utf8")),
    certifications: JSON.parse(fs.readFileSync(path.join(import.meta.dirname, "../content/certifications.json"), "utf8")),
    qualities: JSON.parse(fs.readFileSync(path.join(import.meta.dirname, "../content/qualities.json"), "utf8")),
    projects: JSON.parse(fs.readFileSync(path.join(import.meta.dirname, "../content/projects.json"), "utf8")),
    testimonials: JSON.parse(fs.readFileSync(path.join(import.meta.dirname, "../content/testimonials.json"), "utf8")),
    articles: JSON.parse(fs.readFileSync(path.join(import.meta.dirname, "../content/articles.json"), "utf8")),
  })

  const files = contentToPublishFiles(content)
  assert.equal(files.some((file) => file.path === "content/site.json"), true)
  const result = await publishToGitHub(
    { token: "super-secret-token", repo: "blinksitsolution-web/james-portfolio", branch: "main" },
    files.slice(0, 1),
    "Update portfolio content from the admin dashboard",
    fetchImpl,
  )
  assert.equal(result.commitSha, "new-commit")
  assert.equal(calls.some((call) => call.method === "PATCH" && call.url.includes("/git/refs/heads/main")), true)
  assert.equal(calls.every((call) => call.auth === "Bearer super-secret-token"), true)
  assert.equal(JSON.stringify(calls).includes("super-secret-token") , true)
  const commit = calls.find((call) => call.method === "POST" && call.url.endsWith("/git/commits"))
  assert.equal(commit?.body.parents[0], "parent-sha")
  assert.equal(commit?.body.message.includes("admin dashboard"), true)
})

test("large videos are warned about and files over GitHub's limit are rejected", () => {
  assert.equal(mediaWarning("public/photo.png", 200_000), null)
  const warning = mediaWarning("public/pitch.mp4", 60 * 1024 * 1024)
  assert.match(warning || "", /100MB/)
  assert.throws(() => mediaWarning("public/huge.mp4", 96 * 1024 * 1024), /100MB/)
})

test("publisher refuses paths outside content and public", () => {
  assert.throws(() => assertSafeRepoPath("../secrets.env"))
  assert.throws(() => assertSafeRepoPath("public/../content/site.json"))
  assert.doesNotThrow(() => assertSafeRepoPath("content/site.json"))
  assert.doesNotThrow(() => assertSafeRepoPath("public/profile4.png"))
})
