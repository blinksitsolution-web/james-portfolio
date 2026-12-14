"use client"

import { useState } from "react"
import { ChevronRight, ExternalLink, Github } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import type { SiteContent } from "@/lib/content/schema"

export default function Projects({ projects }: { projects: SiteContent["projects"] }) {
  const [selectedProject, setSelectedProject] = useState<number | null>(null)
  const selected = selectedProject === null ? null : projects[selectedProject]

  return (
    <section id="projects" className="py-16 scroll-mt-20">
      <div className="space-y-6">
        <div className="space-y-2">
          <h2 className="text-3xl font-bold tracking-tight">Selected Projects</h2>
          <div className="w-20 h-1 bg-primary rounded"></div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {projects.map((project, index) => (
            <Card key={project.id} className="flex flex-col h-full transition-all duration-300 hover:shadow-md">
              <CardHeader>
                <CardTitle>{project.title}</CardTitle>
                <CardDescription className="font-medium text-primary">{project.role}</CardDescription>
              </CardHeader>
              <CardContent className="flex-grow">
                <p className="text-muted-foreground mb-4">{project.description}</p>
                <div className="flex flex-wrap gap-2">
                  {project.tech.map((tech) => (
                    <Badge key={tech} variant="secondary">
                      {tech}
                    </Badge>
                  ))}
                </div>
              </CardContent>
              <CardFooter className="flex flex-wrap gap-2">
                <Dialog>
                  <DialogTrigger asChild>
                    <Button variant="outline" size="sm" onClick={() => setSelectedProject(index)}>
                      <span>Details</span>
                      <ChevronRight className="h-4 w-4 ml-1" />
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[600px] max-h-[85vh] overflow-y-auto">
                    {selected && (
                      <>
                        <DialogHeader>
                          <DialogTitle>{selected.title}</DialogTitle>
                          <DialogDescription>{selected.role}</DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4 mt-4">
                          <p className="text-sm">{selected.description}</p>
                          {selected.achievements.length > 0 && (
                            <div>
                              <h4 className="text-sm font-semibold">Key Achievements</h4>
                              <ul className="mt-2 space-y-2">
                                {selected.achievements.map((achievement) => (
                                  <li key={achievement} className="flex items-start">
                                    <span className="text-primary mr-2">•</span>
                                    <span className="text-sm">{achievement}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                          {selected.challenge && (
                            <div>
                              <h4 className="text-sm font-semibold">Challenge</h4>
                              <p className="text-sm mt-1">{selected.challenge}</p>
                            </div>
                          )}
                          {selected.solution && (
                            <div>
                              <h4 className="text-sm font-semibold">Solution</h4>
                              <p className="text-sm mt-1">{selected.solution}</p>
                            </div>
                          )}
                          {selected.caseStudy && (
                            <div>
                              <h4 className="text-sm font-semibold">{selected.caseStudy.title}</h4>
                              <ul className="mt-2 space-y-1">
                                {selected.caseStudy.requirements.map((requirement) => (
                                  <li key={requirement} className="text-sm">
                                    {requirement}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      </>
                    )}
                  </DialogContent>
                </Dialog>

                {project.liveLink && (
                  <Button variant="ghost" size="sm" asChild>
                    <a href={project.liveLink} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1">
                      Live Demo <ExternalLink size={14} />
                    </a>
                  </Button>
                )}
                {project.githubLink && (
                  <Button variant="ghost" size="sm" asChild>
                    <a href={project.githubLink} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1">
                      GitHub <Github size={14} />
                    </a>
                  </Button>
                )}
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
