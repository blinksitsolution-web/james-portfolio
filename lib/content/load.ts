import fs from "fs"
import path from "path"
import site from "@/content/site.json"
import experience from "@/content/experience.json"
import education from "@/content/education.json"
import skills from "@/content/skills.json"
import certifications from "@/content/certifications.json"
import qualities from "@/content/qualities.json"
import projects from "@/content/projects.json"
import testimonials from "@/content/testimonials.json"
import articles from "@/content/articles.json"
import { CONTENT_FILE_NAMES, contentSchema, type SiteContent } from "./schema"

const bundled: SiteContent = {
  site,
  experience,
  education,
  skills,
  certifications,
  qualities,
  projects,
  testimonials,
  articles,
} as SiteContent

/** Content baked into the deployment. Vercel rebuilds this after a GitHub commit. */
export function loadContent(): SiteContent {
  return contentSchema.parse(bundled)
}

export function contentDirectory() {
  return path.join(process.cwd(), "content")
}

/** Fresh read from disk, used by the admin when it is not loading from GitHub. */
export function loadContentFromDisk(): SiteContent {
  const data: Record<string, unknown> = {}
  for (const name of CONTENT_FILE_NAMES) {
    const file = path.join(contentDirectory(), `${name}.json`)
    data[name] = JSON.parse(fs.readFileSync(file, "utf8"))
  }
  return contentSchema.parse(data)
}

export function writeContentToDisk(content: SiteContent) {
  const dir = contentDirectory()
  fs.mkdirSync(dir, { recursive: true })
  for (const name of CONTENT_FILE_NAMES) {
    const file = path.join(dir, `${name}.json`)
    fs.writeFileSync(file, `${JSON.stringify(content[name], null, 2)}\n`)
  }
}
