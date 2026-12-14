"use client"

import { useState } from "react"
import { BookOpen, Code, Coffee, User } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { SiteContent } from "@/lib/content/schema"

const ICONS = {
  professional: User,
  education: BookOpen,
  personal: Coffee,
  approach: Code,
} as const

export default function About({ about }: { about: SiteContent["site"]["about"] }) {
  const [activeTab, setActiveTab] = useState(about.tabs[0]?.id ?? "professional")

  return (
    <section id="about" className="py-16 scroll-mt-20">
      <div className="container mx-auto px-6 md:px-8 lg:px-12 max-w-6xl">
        <div className="space-y-6">
          <div className="space-y-2 text-center">
            <h2 className="text-3xl font-bold tracking-tight">{about.heading}</h2>
            <div className="w-20 h-1 bg-primary mx-auto rounded"></div>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid mb-6 max-w-2xl mx-auto" style={{ gridTemplateColumns: `repeat(${about.tabs.length}, minmax(0, 1fr))` }}>
              {about.tabs.map((tab) => {
                const Icon = ICONS[tab.id as keyof typeof ICONS] ?? User
                return (
                  <TabsTrigger key={tab.id} value={tab.id} className="flex items-center gap-2">
                    <Icon className="h-4 w-4" />
                    <span className="hidden sm:inline">{tab.label}</span>
                  </TabsTrigger>
                )
              })}
            </TabsList>

            {about.tabs.map((tab) => (
              <TabsContent key={tab.id} value={tab.id} className="mt-0">
                <Card className="border-l-4 border-primary bg-[#FFF8F2] dark:bg-[#2A1A0A]">
                  <CardContent className="p-6 space-y-4">
                    {tab.paragraphs.map((paragraph) => (
                      <p key={paragraph} className="text-lg leading-relaxed text-gray-700 dark:text-gray-300">
                        {paragraph}
                      </p>
                    ))}
                  </CardContent>
                </Card>
              </TabsContent>
            ))}
          </Tabs>
        </div>
      </div>
    </section>
  )
}
