"use client"

import { useState } from "react"
import { Calendar } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ContentIcon } from "@/components/content-icon"
import type { SiteContent } from "@/lib/content/schema"

const STATUS_LABEL = {
  active: "Active",
  expired: "Expired",
  training: "Training",
} as const

export default function Skills({
  skills,
  certifications,
  qualities,
}: {
  skills: SiteContent["skills"]
  certifications: SiteContent["certifications"]
  qualities: SiteContent["qualities"]
}) {
  const [activeTab, setActiveTab] = useState("categories")

  return (
    <section id="skills" className="py-16 scroll-mt-20">
      <div className="container mx-auto px-4">
        <div className="space-y-6">
          <div className="space-y-2 text-center">
            <h2 className="text-3xl font-bold tracking-tight">{skills.heading}</h2>
            <div className="w-20 h-1 bg-primary mx-auto rounded"></div>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full max-w-2xl mx-auto grid-cols-3 mb-6">
              <TabsTrigger value="categories">By Category</TabsTrigger>
              <TabsTrigger value="proficiency">By Proficiency</TabsTrigger>
              <TabsTrigger value="credentials">Certifications & Qualities</TabsTrigger>
            </TabsList>

            <TabsContent value="categories" className="mt-0">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {skills.categories.map((skill) => (
                  <Card key={skill.id} className="overflow-hidden border-l-4 border-primary bg-[#FFF8F2] dark:bg-[#2A1A0A]">
                    <CardHeader className="pb-2">
                      <div className="flex items-center gap-2">
                        <div className="text-primary">
                          <ContentIcon name={skill.icon} className="h-6 w-6" />
                        </div>
                        <CardTitle className="text-lg text-gray-800 dark:text-gray-100">{skill.category}</CardTitle>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <CardDescription className="text-sm text-gray-600 dark:text-gray-300">{skill.skills}</CardDescription>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="proficiency" className="mt-0">
              <Card className="border-l-4 border-primary bg-[#FFF8F2] dark:bg-[#2A1A0A]">
                <CardContent className="p-6">
                  <div className="space-y-6">
                    {skills.levels.map((skill) => (
                      <div key={skill.id} className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-sm font-medium text-gray-800 dark:text-gray-100">{skill.name}</span>
                          <span className="text-sm text-primary font-medium">{skill.level}%</span>
                        </div>
                        <Progress value={skill.level} className="h-2" />
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="credentials" className="mt-0 space-y-10">
              <div id="certifications" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 scroll-mt-24">
                {certifications.map((cert) => (
                  <Card key={cert.id} className="text-center h-full border-l-4 border-primary bg-[#FFF8F2] dark:bg-[#2A1A0A]">
                    <CardHeader className="pb-2 flex flex-col items-center">
                      <div className="text-primary mb-2">
                        <ContentIcon name="award" className="h-8 w-8" />
                      </div>
                      <CardTitle className="text-lg text-gray-800 dark:text-gray-100">{cert.name}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <CardDescription className="text-gray-600 dark:text-gray-300">{cert.issuer}</CardDescription>
                      <p className="mt-2 text-xs font-medium uppercase tracking-wide text-primary">{STATUS_LABEL[cert.status]}</p>
                      {cert.date ? (
                        <div className="flex items-center justify-center mt-2 text-xs text-primary">
                          <Calendar className="h-3 w-3 mr-1" />
                          <span>{cert.date}</span>
                        </div>
                      ) : null}
                    </CardContent>
                  </Card>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {qualities.map((quality) => (
                  <Card key={quality.id} className="border-l-4 border-primary bg-[#FFF8F2] dark:bg-[#2A1A0A]">
                    <CardHeader className="pb-2">
                      <div className="flex items-center gap-2">
                        <div className="text-primary">
                          <ContentIcon name={quality.icon} className="h-6 w-6" />
                        </div>
                        <CardTitle className="text-lg text-gray-800 dark:text-gray-100">{quality.title}</CardTitle>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <CardDescription className="text-sm text-gray-600 dark:text-gray-300">{quality.description}</CardDescription>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </section>
  )
}
