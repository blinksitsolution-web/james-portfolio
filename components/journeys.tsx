"use client"

import { useState } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { SiteContent } from "@/lib/content/schema"

type Experience = SiteContent["experience"]
type Education = SiteContent["education"]

function Timeline({
  items,
  sectionId,
}: {
  items: { key: string; title: string; meta: string; body: string; extra?: string[] }[]
  sectionId: string
}) {
  const [active, setActive] = useState<number | null>(null)

  return (
    <div id={sectionId} className="relative mt-10 scroll-mt-24">
      <div className="absolute top-0 left-[15px] sm:left-1/2 w-0.5 h-full bg-primary/30 -translate-x-1/2 z-0 rounded-full" />
      <div className="relative z-10">
        {items.map((item, index) => (
          <div key={item.key} className={`mb-8 flex flex-col sm:flex-row ${index % 2 === 0 ? "sm:flex-row-reverse" : ""}`}>
            <div className="sm:w-1/2 flex items-center justify-center sm:justify-end sm:pr-8">
              <div
                onClick={() => setActive(index)}
                className={`cursor-pointer rounded-lg p-6 w-full transition-all duration-300 ease-in-out ${
                  active === index
                    ? "bg-[#FFF8F2] border-l-4 sm:border-l-0 sm:border-r-4 border-primary dark:bg-[#2A1A0A]"
                    : "bg-card hover:bg-card/80"
                } ${index % 2 === 0 ? "sm:text-right sm:border-r-0 sm:border-l-4" : ""}`}
              >
                <h3 className={`text-xl font-bold ${active === index ? "text-gray-800 dark:text-gray-100" : ""}`}>{item.title}</h3>
                <p className="text-primary font-medium">{item.meta}</p>
                <p className={`mt-2 ${active === index ? "text-gray-600 dark:text-gray-300" : "text-muted-foreground"}`}>{item.body}</p>
                {item.extra && item.extra.length > 0 && (
                  <ul className={`mt-3 space-y-1 text-sm ${active === index ? "text-gray-600 dark:text-gray-300" : "text-muted-foreground"}`}>
                    {item.extra.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
            <div className="flex sm:w-9 justify-center my-4 sm:my-0">
              <div className={`w-5 h-5 rounded-full border-4 ${active === index ? "bg-primary border-background" : "bg-primary/30 border-background"}`} />
            </div>
            <div className="sm:w-1/2" />
          </div>
        ))}
      </div>
    </div>
  )
}

export default function Journeys({ experience, education }: { experience: Experience; education: Education }) {
  const professional = experience.map((item) => ({
    key: item.id,
    title: `${item.role} — ${item.organization}`,
    meta: `${item.start} – ${item.end}${item.location ? ` · ${item.location}` : ""}`,
    body: item.summary,
    extra: item.highlights,
  }))
  const academic = education.map((item) => ({
    key: item.id,
    title: item.title,
    meta: item.period,
    body: [item.organization, item.detail].filter(Boolean).join(" — "),
  }))

  return (
    <section id="journeys" className="py-16 scroll-mt-20">
      <div className="container mx-auto px-6 md:px-8 lg:px-12 max-w-6xl">
        <div className="space-y-6">
          <div className="space-y-2 text-center">
            <h2 className="text-3xl font-bold tracking-tight">Professional & Educational Journey</h2>
            <div className="w-20 h-1 bg-primary mx-auto rounded"></div>
          </div>
          <Tabs defaultValue="professional" className="w-full">
            <TabsList className="grid w-full max-w-md mx-auto grid-cols-2 mb-6">
              <TabsTrigger value="professional">Professional Journey</TabsTrigger>
              <TabsTrigger value="education">Educational Journey</TabsTrigger>
            </TabsList>
            <TabsContent value="professional">
              <Timeline items={professional} sectionId="journey" />
            </TabsContent>
            <TabsContent value="education">
              <Timeline items={academic} sectionId="education" />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </section>
  )
}
