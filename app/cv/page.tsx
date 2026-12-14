import type { Metadata } from "next"
import CvDocument from "@/components/cv-document"
import CvToolbar from "@/components/cv-toolbar"
import { loadContent } from "@/lib/content/load"
import "./print.css"

export function generateMetadata(): Metadata {
  const { site } = loadContent()
  return {
    title: `${site.hero.name} | CV`,
    description: site.seo.description,
    robots: { index: true, follow: true },
  }
}

export default function CVPage() {
  const content = loadContent()
  return (
    <div className="min-h-screen bg-white">
      <CvToolbar />
      <CvDocument content={content} />
    </div>
  )
}
