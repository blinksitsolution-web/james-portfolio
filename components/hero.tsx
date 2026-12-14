"use client"

import { useEffect, useState } from "react"
import { ArrowRight, Mail, Linkedin, MapPin, Github } from "lucide-react"
import Image from "next/image"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import type { SiteContent } from "@/lib/content/schema"

type HeroContent = SiteContent["site"]["hero"]
type Social = SiteContent["site"]["social"]

export default function Hero({ hero, social }: { hero: HeroContent; social: Social }) {
  const [typedText, setTypedText] = useState("")
  const [imageError, setImageError] = useState(false)
  const email = social.find((item) => item.id === "email")
  const linkedin = social.find((item) => item.id === "linkedin")
  const medium = social.find((item) => item.id === "medium")

  useEffect(() => {
    if (typedText.length < hero.headline.length) {
      const timeout = setTimeout(() => {
        setTypedText(hero.headline.substring(0, typedText.length + 1))
      }, 100)
      return () => clearTimeout(timeout)
    }
  }, [typedText, hero.headline])

  return (
    <section className="py-20 md:py-28 min-h-[90vh] flex items-center">
      <div className="flex flex-col md:flex-row items-center gap-8">
        <div className="w-full md:w-2/3 space-y-6">
          <div className="space-y-2">
            <p className="text-sm font-medium text-primary">{hero.greeting}</p>
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight">{hero.name}</h1>
            <div className="min-h-[4.5rem] md:min-h-[4rem]">
              <h2 className="text-xl md:text-2xl font-medium tracking-wide text-primary break-words">
                {typedText}
                <span className="animate-pulse">|</span>
              </h2>
            </div>
            <div className="flex flex-wrap gap-2 mt-4">
              {hero.badges.map((badge) => (
                <Badge key={badge} variant="secondary" className="text-sm">
                  {badge}
                </Badge>
              ))}
            </div>
          </div>

          <p className="text-muted-foreground text-lg">{hero.summary}</p>

          <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 text-sm text-muted-foreground">
            {email && (
              <div className="flex items-center gap-1">
                <Mail size={16} />
                <a href={email.href} className="hover:text-primary transition-colors">
                  {email.href.replace("mailto:", "")}
                </a>
              </div>
            )}
            {linkedin && (
              <div className="flex items-center gap-1">
                <Linkedin size={16} />
                <a href={linkedin.href} target="_blank" rel="noopener noreferrer" className="hover:text-primary transition-colors">
                  LinkedIn
                </a>
              </div>
            )}
            {medium && (
              <div className="flex items-center gap-1">
                <a href={medium.href} target="_blank" rel="noopener noreferrer" className="hover:text-primary transition-colors">
                  Medium
                </a>
              </div>
            )}
            <div className="flex items-center gap-1">
              <MapPin size={16} />
              <span>{hero.location}</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row flex-wrap gap-4 pt-4">
            {hero.ctas.map((cta) => {
              const external = cta.href.startsWith("http")
              return (
                <Button key={cta.href + cta.label} variant={cta.variant} asChild>
                  <a href={cta.href} target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined}>
                    {cta.label}
                    {cta.variant === "default" ? <ArrowRight className="ml-2 h-4 w-4" /> : null}
                    {cta.href.includes("github.com") ? <Github className="ml-2 h-4 w-4" /> : null}
                  </a>
                </Button>
              )
            })}
          </div>
        </div>

        <div className="w-full md:w-1/3 flex justify-center">
          <div className="relative w-64 h-64 rounded-full overflow-hidden border-4 border-primary/20">
            {!imageError ? (
              <Image
                src={hero.image}
                alt={hero.imageAlt}
                fill
                className="object-cover"
                priority
                onError={() => setImageError(true)}
              />
            ) : (
              <div className="w-full h-full bg-primary/10 flex items-center justify-center text-primary text-4xl font-bold">
                JA
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
