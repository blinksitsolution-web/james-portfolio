"use client"

import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react"
import { useRouter } from "next/navigation"
import Overview from "@/components/admin/overview"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import type { SiteContent } from "@/lib/content/schema"
import { GITHUB_MAX_BYTES, REQUEST_WARN_BYTES, mediaWarning } from "@/lib/media"

type Field = { key: string; label: string; type: "text" | "textarea" | "lines" | "select"; options?: string[] }
type SectionId =
  | "overview"
  | "seo"
  | "hero"
  | "about"
  | "elevator"
  | "experience"
  | "education"
  | "certifications"
  | "skills"
  | "projects"
  | "testimonials"
  | "articles"
  | "qualities"
  | "contact"
  | "social"
  | "nav"
  | "footer"
  | "media"

const SECTIONS: { id: SectionId; label: string }[] = [
  { id: "seo", label: "SEO" },
  { id: "hero", label: "Hero" },
  { id: "about", label: "About" },
  { id: "elevator", label: "Elevator pitch" },
  { id: "experience", label: "Experience" },
  { id: "education", label: "Education" },
  { id: "certifications", label: "Certifications" },
  { id: "skills", label: "Skills" },
  { id: "projects", label: "Projects" },
  { id: "testimonials", label: "Testimonials" },
  { id: "articles", label: "Articles" },
  { id: "qualities", label: "Qualities" },
  { id: "contact", label: "Contact" },
  { id: "social", label: "Social links" },
  { id: "nav", label: "Navigation" },
  { id: "footer", label: "Footer" },
  { id: "media", label: "Images & video" },
]

type PendingFile = { path: string; base64: string; name: string; size: number }

export default function AdminDashboard() {
  const router = useRouter()
  const [content, setContent] = useState<SiteContent | null>(null)
  const [source, setSource] = useState("")
  const [section, setSection] = useState<SectionId>("overview")
  const [status, setStatus] = useState("")
  const [error, setError] = useState("")
  const [warnings, setWarnings] = useState<string[]>([])
  const [pending, setPending] = useState(false)
  const [files, setFiles] = useState<PendingFile[]>([])

  useEffect(() => {
    let cancelled = false
    async function loadContent() {
      const response = await fetch("/api/admin/content")
      if (cancelled) return
      if (response.status === 401) {
        router.push("/admin/login")
        return
      }
      const body = await response.json()
      if (!response.ok) {
        setError(body.error || "Could not load content")
        return
      }
      setContent(body.content)
      setSource(body.source)
    }
    void loadContent()
    return () => {
      cancelled = true
    }
  }, [router])

  async function save(acknowledgeLargeFiles = false) {
    if (!content) return
    setPending(true)
    setError("")
    setStatus("")
    const response = await fetch("/api/admin/save", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        content,
        media: files.map(({ path, base64 }) => ({ path, base64 })),
        acknowledgeLargeFiles,
      }),
    })
    const body = await response.json()
    setPending(false)
    if (response.status === 401) {
      router.push("/admin/login")
      return
    }
    if (body.requiresAcknowledgement) {
      setWarnings(body.warnings || [])
      setError("Confirm the file-size warning before saving.")
      return
    }
    if (!response.ok) {
      setError(body.issues ? `${body.error}: ${body.issues.join("; ")}` : body.error || "Save failed")
      return
    }
    setWarnings(body.warnings || [])
    setStatus(body.message)
    setFiles([])
  }

  const goToLogin = useCallback(() => {
    router.push("/admin/login")
  }, [router])

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" })
    router.push("/admin/login")
    router.refresh()
  }

  const sectionLabel = section === "overview" ? "Overview" : SECTIONS.find((item) => item.id === section)?.label
  const editing = section !== "overview"

  return (
    <div className="min-h-screen bg-[#090909] text-zinc-100 md:grid md:grid-cols-[240px_minmax(0,1fr)]">
      <aside className="border-b border-white/10 bg-[#0c0c0c] md:sticky md:top-0 md:flex md:h-screen md:flex-col md:border-b-0 md:border-r">
        <div className="px-5 py-5">
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-zinc-500">Portfolio</p>
          <p className="mt-1 text-[15px] font-semibold tracking-tight">James Ackah-Blay</p>
        </div>
        <div className="flex gap-2 overflow-x-auto px-3 pb-3 md:block md:space-y-1 md:overflow-visible md:px-3 md:pb-2">
          <SideLink active={section === "overview"} onClick={() => setSection("overview")}>Overview</SideLink>
          <SideLink active={section === "media"} onClick={() => setSection("media")}>Media</SideLink>
          <button type="button" onClick={logout} className="rounded-md px-3 py-2 text-sm text-zinc-400 hover:bg-white/5 hover:text-white md:hidden">
            Sign out
          </button>
        </div>
        <p className="hidden px-6 pb-2 pt-4 text-[11px] font-medium uppercase tracking-[0.16em] text-zinc-500 md:block">Content</p>
        <nav className="hidden flex-1 space-y-0.5 overflow-y-auto px-3 md:block">
          {SECTIONS.filter((item) => item.id !== "media").map((item) => (
            <SideLink key={item.id} active={section === item.id} onClick={() => setSection(item.id)}>{item.label}</SideLink>
          ))}
        </nav>
        <div className="mt-auto hidden border-t border-white/10 p-3 md:block">
          <button type="button" onClick={logout} className="w-full rounded-md px-3 py-2 text-left text-sm text-zinc-400 hover:bg-white/5 hover:text-white">
            Sign out
          </button>
          <p className="px-3 pt-2 text-[11px] text-zinc-600">{source === "github" ? "Publishes to GitHub" : "Saving on this machine"}</p>
        </div>
      </aside>

      <div className="min-w-0 px-4 py-6 sm:px-8">
        <div className="mx-auto max-w-5xl space-y-5">
          {editing && (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h1 className="text-2xl font-semibold tracking-tight">{sectionLabel}</h1>
                <p className="mt-1 text-sm text-zinc-500">Changes go live about a minute after you save.</p>
              </div>
              <Button onClick={() => save(false)} disabled={pending || !content} className="shrink-0">
                {pending ? "Saving..." : "Save changes"}
              </Button>
            </div>
          )}

          <label className="block text-sm md:hidden">
            <span className="text-zinc-400">Section</span>
            <select
              className="mt-1 w-full rounded-lg border border-white/10 bg-[#111] px-3 py-2"
              value={section}
              onChange={(event) => setSection(event.target.value as SectionId)}
            >
              <option value="overview">Overview</option>
              {SECTIONS.map((item) => (
                <option key={item.id} value={item.id}>{item.label}</option>
              ))}
            </select>
          </label>

          {status && <p className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm">{status}</p>}
          {error && <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm">{error}</p>}
          {warnings.length > 0 && (
            <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-sm">
              {warnings.map((warning) => <p key={warning}>{warning}</p>)}
              <Button className="mt-3" variant="outline" onClick={() => save(true)} disabled={pending}>Save anyway</Button>
            </div>
          )}

          {section === "overview" ? (
            <Overview onUnauthorized={goToLogin} />
          ) : !content ? (
            <p className="text-sm text-zinc-500">Loading content…</p>
          ) : (
            <SectionEditor section={section} content={content} setContent={setContent} files={files} setFiles={setFiles} />
          )}
        </div>
      </div>
    </div>
  )
}

function SideLink({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`block shrink-0 rounded-md px-3 py-2 text-left text-sm ${active ? "bg-white text-black" : "text-zinc-400 hover:bg-white/5 hover:text-white"}`}
    >
      {children}
    </button>
  )
}

function SectionEditor({
  section,
  content,
  setContent,
  files,
  setFiles,
}: {
  section: SectionId
  content: SiteContent
  setContent: (content: SiteContent) => void
  files: PendingFile[]
  setFiles: (files: PendingFile[]) => void
}) {
  if (section === "seo") return <ObjectEditor value={content.site.seo} fields={[{ key: "title", label: "Title", type: "text" }, { key: "description", label: "Description", type: "textarea" }]} onChange={(seo) => setContent({ ...content, site: { ...content.site, seo } })} />
  if (section === "hero") {
    return (
      <div className="space-y-4">
        <ObjectEditor
          value={content.site.hero}
          fields={[
            { key: "greeting", label: "Greeting", type: "text" },
            { key: "name", label: "Name", type: "text" },
            { key: "headline", label: "Headline", type: "textarea" },
            { key: "summary", label: "Summary", type: "textarea" },
            { key: "location", label: "Location", type: "text" },
            { key: "image", label: "Image path", type: "text" },
            { key: "imageAlt", label: "Image alt text", type: "text" },
            { key: "badges", label: "Badges (one per line)", type: "lines" },
          ]}
          onChange={(hero) => setContent({ ...content, site: { ...content.site, hero } })}
        />
        <CollectionEditor
          items={content.site.hero.ctas}
          fields={[{ key: "label", label: "Label", type: "text" }, { key: "href", label: "Link", type: "text" }, { key: "variant", label: "Style", type: "select", options: ["default", "outline"] }]}
          blank={() => ({ label: "New button", href: "#contact", variant: "outline" as const })}
          onChange={(ctas) => setContent({ ...content, site: { ...content.site, hero: { ...content.site.hero, ctas } } })}
        />
      </div>
    )
  }
  if (section === "about") {
    return (
      <div className="space-y-4">
        <TextField label="Heading" value={content.site.about.heading} onChange={(heading) => setContent({ ...content, site: { ...content.site, about: { ...content.site.about, heading } } })} />
        <CollectionEditor
          items={content.site.about.tabs}
          fields={[{ key: "id", label: "Id", type: "text" }, { key: "label", label: "Tab label", type: "text" }, { key: "paragraphs", label: "Paragraphs (one per line)", type: "lines" }]}
          blank={() => ({ id: crypto.randomUUID(), label: "New tab", paragraphs: ["Write a paragraph."] })}
          onChange={(tabs) => setContent({ ...content, site: { ...content.site, about: { ...content.site.about, tabs } } })}
        />
      </div>
    )
  }
  if (section === "elevator") return <ObjectEditor value={content.site.elevator} fields={[{ key: "heading", label: "Heading", type: "text" }, { key: "headingAccent", label: "Accent word", type: "text" }, { key: "intro", label: "Intro", type: "textarea" }, { key: "videoSrc", label: "Video path", type: "text" }, { key: "poster", label: "Poster image", type: "text" }, { key: "closing", label: "Closing", type: "textarea" }, { key: "ctaLabel", label: "Button label", type: "text" }, { key: "ctaHref", label: "Button link", type: "text" }]} onChange={(elevator) => setContent({ ...content, site: { ...content.site, elevator } })} />
  if (section === "experience") return <CollectionEditor items={content.experience} fields={experienceFields} blank={blankExperience} onChange={(experience) => setContent({ ...content, experience })} title={(item) => `${item.role} — ${item.organization}`} />
  if (section === "education") return <CollectionEditor items={content.education} fields={educationFields} blank={blankEducation} onChange={(education) => setContent({ ...content, education })} title={(item) => item.title} />
  if (section === "certifications") return <CollectionEditor items={content.certifications} fields={certFields} blank={blankCert} onChange={(certifications) => setContent({ ...content, certifications })} title={(item) => item.name} />
  if (section === "skills") {
    return (
      <div className="space-y-8">
        <TextField label="Heading" value={content.skills.heading} onChange={(heading) => setContent({ ...content, skills: { ...content.skills, heading } })} />
        <div>
          <h2 className="mb-3 font-medium">Categories</h2>
          <CollectionEditor items={content.skills.categories} fields={[{ key: "category", label: "Category", type: "text" }, { key: "skills", label: "Skills", type: "textarea" }, { key: "icon", label: "Icon", type: "text" }]} blank={() => ({ id: crypto.randomUUID(), category: "New category", skills: "", icon: "shield" })} onChange={(categories) => setContent({ ...content, skills: { ...content.skills, categories } })} title={(item) => item.category} />
        </div>
        <div>
          <h2 className="mb-3 font-medium">Proficiency</h2>
          <CollectionEditor items={content.skills.levels} fields={[{ key: "name", label: "Name", type: "text" }, { key: "level", label: "Level (0-100)", type: "text" }]} blank={() => ({ id: crypto.randomUUID(), name: "New skill", level: 50 })} onChange={(levels) => setContent({ ...content, skills: { ...content.skills, levels: levels.map((level) => ({ ...level, level: Number(level.level) })) } })} title={(item) => item.name} />
        </div>
      </div>
    )
  }
  if (section === "projects") return <CollectionEditor items={content.projects} fields={projectFields} blank={blankProject} onChange={(projects) => setContent({ ...content, projects })} title={(item) => item.title} extra={(item, update) => <CaseStudyFields item={item} update={update} />} />
  if (section === "testimonials") return <CollectionEditor items={content.testimonials} fields={[{ key: "quote", label: "Quote", type: "textarea" }, { key: "author", label: "Author", type: "text" }, { key: "role", label: "Role", type: "text" }]} blank={() => ({ id: crypto.randomUUID(), quote: "", author: "", role: "" })} onChange={(testimonials) => setContent({ ...content, testimonials })} title={(item) => item.author || "Testimonial"} />
  if (section === "articles") return <CollectionEditor items={content.articles} fields={[{ key: "title", label: "Title", type: "text" }, { key: "description", label: "Description", type: "textarea" }, { key: "date", label: "Date", type: "text" }, { key: "readTime", label: "Read time", type: "text" }, { key: "url", label: "URL", type: "text" }, { key: "tags", label: "Tags (one per line)", type: "lines" }]} blank={() => ({ id: crypto.randomUUID(), title: "New article", description: "", date: "", readTime: "", tags: [], url: "https://medium.com/@jamesblay80" })} onChange={(articles) => setContent({ ...content, articles })} title={(item) => item.title} />
  if (section === "qualities") return <CollectionEditor items={content.qualities} fields={[{ key: "title", label: "Title", type: "text" }, { key: "description", label: "Description", type: "textarea" }, { key: "icon", label: "Icon", type: "text" }]} blank={() => ({ id: crypto.randomUUID(), title: "New quality", description: "", icon: "message" })} onChange={(qualities) => setContent({ ...content, qualities })} title={(item) => item.title} />
  if (section === "contact") return <ObjectEditor value={content.site.contact} fields={[{ key: "heading", label: "Heading", type: "text" }, { key: "title", label: "Card title", type: "text" }, { key: "description", label: "Description", type: "textarea" }, { key: "helpHeading", label: "Help heading", type: "text" }, { key: "help", label: "Help items (one per line)", type: "lines" }, { key: "formTitle", label: "Form title", type: "text" }, { key: "formDescription", label: "Form description", type: "textarea" }]} onChange={(contact) => setContent({ ...content, site: { ...content.site, contact: { ...content.site.contact, ...contact, emailjs: content.site.contact.emailjs } } })} />
  if (section === "social") return <CollectionEditor items={content.site.social} fields={[{ key: "id", label: "Id", type: "text" }, { key: "label", label: "Label", type: "text" }, { key: "href", label: "URL", type: "text" }]} blank={() => ({ id: crypto.randomUUID(), label: "New link", href: "https://" })} onChange={(social) => setContent({ ...content, site: { ...content.site, social } })} title={(item) => item.label} />
  if (section === "nav") return <CollectionEditor items={content.site.nav} fields={[{ key: "name", label: "Name", type: "text" }, { key: "href", label: "Href", type: "text" }, { key: "id", label: "Section id", type: "text" }]} blank={() => ({ name: "New link", href: "#contact", id: crypto.randomUUID() })} onChange={(nav) => setContent({ ...content, site: { ...content.site, nav } })} title={(item) => item.name} />
  if (section === "footer") return <ObjectEditor value={content.site.footer} fields={[{ key: "blurb", label: "Blurb", type: "textarea" }, { key: "newsletter", label: "Newsletter text", type: "textarea" }, { key: "blogLabel", label: "Blog label", type: "text" }, { key: "blogUrl", label: "Blog URL", type: "text" }, { key: "builtWith", label: "Credit line", type: "text" }]} onChange={(footer) => setContent({ ...content, site: { ...content.site, footer } })} />
  return <MediaEditor files={files} setFiles={setFiles} />
}

function ObjectEditor<T extends Record<string, unknown>>({ value, fields, onChange }: { value: T; fields: Field[]; onChange: (value: T) => void }) {
  return (
    <div className="space-y-4 rounded-xl border border-white/10 bg-[#111] p-5">
      {fields.map((field) => (
        <FieldInput key={field.key} field={field} value={value[field.key]} onChange={(next) => onChange({ ...value, [field.key]: next })} />
      ))}
    </div>
  )
}

function CollectionEditor<T extends Record<string, any>>({
  items,
  fields,
  blank,
  onChange,
  title,
  extra,
}: {
  items: T[]
  fields: Field[]
  blank: () => T
  onChange: (items: T[]) => void
  title?: (item: T) => string
  extra?: (item: T, update: (item: T) => void) => ReactNode
}) {
  const move = (index: number, direction: -1 | 1) => {
    const next = items.slice()
    const target = index + direction
    if (target < 0 || target >= next.length) return
    const [item] = next.splice(index, 1)
    next.splice(target, 0, item!)
    onChange(next)
  }

  return (
    <div className="space-y-4">
      {items.map((item, index) => (
        <article key={item.id || index} className="space-y-3 rounded-xl border border-white/10 bg-[#111] p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-medium">{title ? title(item) : `Item ${index + 1}`}</p>
            <div className="flex gap-2">
              <Button type="button" size="sm" variant="outline" onClick={() => move(index, -1)} disabled={index === 0}>Up</Button>
              <Button type="button" size="sm" variant="outline" onClick={() => move(index, 1)} disabled={index === items.length - 1}>Down</Button>
              <Button type="button" size="sm" variant="outline" onClick={() => onChange(items.filter((_, itemIndex) => itemIndex !== index))}>Delete</Button>
            </div>
          </div>
          {fields.map((field) => (
            <FieldInput key={field.key} field={field} value={item[field.key]} onChange={(next) => {
              const copy = items.slice()
              copy[index] = { ...item, [field.key]: next }
              onChange(copy)
            }} />
          ))}
          {extra?.(item, (updated) => {
            const copy = items.slice()
            copy[index] = updated
            onChange(copy)
          })}
        </article>
      ))}
      <Button type="button" variant="outline" onClick={() => onChange([...items, blank()])}>Add entry</Button>
    </div>
  )
}

function FieldInput({ field, value, onChange }: { field: Field; value: unknown; onChange: (value: unknown) => void }) {
  if (field.type === "textarea" || field.type === "lines") {
    const text = field.type === "lines" && Array.isArray(value) ? value.join("\n") : String(value ?? "")
    return (
      <label className="block space-y-1 text-sm">
        <span>{field.label}</span>
        <Textarea value={text} onChange={(event) => onChange(field.type === "lines" ? event.target.value.split("\n").map((line) => line.trim()).filter(Boolean) : event.target.value)} />
      </label>
    )
  }
  if (field.type === "select") {
    return (
      <label className="block space-y-1 text-sm">
        <span>{field.label}</span>
        <select className="w-full rounded-md border bg-background px-3 py-2" value={String(value ?? "")} onChange={(event) => onChange(event.target.value)}>
          {field.options?.map((option) => <option key={option} value={option}>{option}</option>)}
        </select>
      </label>
    )
  }
  return (
    <label className="block space-y-1 text-sm">
      <span>{field.label}</span>
      <Input value={String(value ?? "")} onChange={(event) => onChange(event.target.value)} />
    </label>
  )
}

function TextField({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label className="block space-y-1 text-sm">
      <span>{label}</span>
      <Input value={value} onChange={(event) => onChange(event.target.value)} />
    </label>
  )
}

function CaseStudyFields({ item, update }: { item: SiteContent["projects"][number]; update: (item: SiteContent["projects"][number]) => void }) {
  const title = item.caseStudy?.title ?? ""
  const requirements = item.caseStudy?.requirements.join("\n") ?? ""
  const write = (nextTitle: string, nextRequirements: string) => {
    const lines = nextRequirements.split("\n").map((line) => line.trim()).filter(Boolean)
    update({ ...item, caseStudy: nextTitle ? { title: nextTitle, requirements: lines } : null })
  }
  return (
    <div className="space-y-3 border-t pt-3">
      <TextField label="Case study title (optional)" value={title} onChange={(next) => write(next, requirements)} />
      <label className="block space-y-1 text-sm">
        <span>Case study requirements (one per line)</span>
        <Textarea value={requirements} onChange={(event) => write(title, event.target.value)} />
      </label>
    </div>
  )
}

function MediaEditor({ files, setFiles }: { files: PendingFile[]; setFiles: (files: PendingFile[]) => void }) {
  const [pathValue, setPathValue] = useState("public/uploads/")
  const [localError, setLocalError] = useState("")
  const note = useMemo(() => "Replacing a file uses its existing path, for example public/profile4.png. Saving commits it with the content changes.", [])

  return (
    <div className="space-y-4 rounded-xl border border-white/10 bg-[#111] p-5">
      <p className="text-sm text-zinc-400">{note}</p>
      <TextField label="Repository path" value={pathValue} onChange={setPathValue} />
      <Input
        type="file"
        accept="image/*,video/mp4,video/webm,application/pdf"
        onChange={async (event) => {
          const file = event.target.files?.[0]
          if (!file) return
          setLocalError("")
          try {
            if (file.size > GITHUB_MAX_BYTES) {
              mediaWarning(`public/${file.name}`, file.size)
            }
          } catch (error) {
            setLocalError(error instanceof Error ? error.message : "File is too large for GitHub")
            return
          }
          const warning = file.size > REQUEST_WARN_BYTES ? mediaWarning(`public/${file.name}`, file.size) : null
          const bytes = new Uint8Array(await file.arrayBuffer())
          let binary = ""
          const chunk = 0x2000
          for (let index = 0; index < bytes.length; index += chunk) {
            binary += String.fromCharCode(...bytes.subarray(index, index + chunk))
          }
          const filename = file.name.replace(/[^\w.\- ]+/g, "")
          const destination = pathValue.endsWith("/") || pathValue === "public/uploads" ? `public/uploads/${filename}` : pathValue
          setFiles([...files, { path: destination, base64: btoa(binary), name: file.name, size: file.size }])
          if (warning) setLocalError(warning)
        }}
      />
      {localError && <p className="text-sm text-amber-400">{localError}</p>}
      <ul className="space-y-2 text-sm">
        {files.map((file) => (
          <li key={file.path + file.name} className="flex items-center justify-between gap-3">
            <span>{file.path} ({Math.ceil(file.size / 1024)} KB)</span>
            <Button type="button" size="sm" variant="outline" onClick={() => setFiles(files.filter((item) => item !== file))}>Remove</Button>
          </li>
        ))}
      </ul>
    </div>
  )
}

const experienceFields: Field[] = [
  { key: "role", label: "Role", type: "text" },
  { key: "organization", label: "Organization", type: "text" },
  { key: "start", label: "Start", type: "text" },
  { key: "end", label: "End", type: "text" },
  { key: "location", label: "Location", type: "text" },
  { key: "summary", label: "Summary", type: "textarea" },
  { key: "highlights", label: "Highlights (one per line)", type: "lines" },
]
const educationFields: Field[] = [
  { key: "title", label: "Title", type: "text" },
  { key: "organization", label: "Organization", type: "text" },
  { key: "period", label: "Period", type: "text" },
  { key: "detail", label: "Detail", type: "textarea" },
  { key: "kind", label: "Kind", type: "select", options: ["degree", "diploma", "training"] },
]
const certFields: Field[] = [
  { key: "name", label: "Name", type: "text" },
  { key: "issuer", label: "Issuer", type: "text" },
  { key: "date", label: "Date", type: "text" },
  { key: "status", label: "Status", type: "select", options: ["active", "expired", "training"] },
]
const projectFields: Field[] = [
  { key: "title", label: "Title", type: "text" },
  { key: "role", label: "Role", type: "text" },
  { key: "description", label: "Description", type: "textarea" },
  { key: "tech", label: "Tech (one per line)", type: "lines" },
  { key: "liveLink", label: "Live link", type: "text" },
  { key: "githubLink", label: "GitHub link", type: "text" },
  { key: "achievements", label: "Achievements (one per line)", type: "lines" },
  { key: "challenge", label: "Challenge", type: "textarea" },
  { key: "solution", label: "Solution", type: "textarea" },
]

function blankExperience() {
  return { id: crypto.randomUUID(), role: "", organization: "", start: "", end: "", location: "", summary: "", highlights: [] }
}
function blankEducation() {
  return { id: crypto.randomUUID(), title: "", organization: "", period: "", detail: "", kind: "training" as const }
}
function blankCert() {
  return { id: crypto.randomUUID(), name: "", issuer: "", date: "", status: "training" as const }
}
function blankProject() {
  return {
    id: crypto.randomUUID(),
    title: "New project",
    role: "",
    description: "",
    tech: [],
    liveLink: null,
    githubLink: null,
    achievements: [],
    challenge: "",
    solution: "",
    caseStudy: null,
  }
}
