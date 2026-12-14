"use client"

import { useState } from "react"
import emailjs from "@emailjs/browser"
import { Github, Linkedin, Mail, Twitter } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useToast } from "@/hooks/use-toast"
import type { SiteContent } from "@/lib/content/schema"

const ICONS = {
  email: Mail,
  linkedin: Linkedin,
  github: Github,
  twitter: Twitter,
} as const

export default function Footer({
  name,
  footer,
  social,
  contact,
}: {
  name: string
  footer: SiteContent["site"]["footer"]
  social: SiteContent["site"]["social"]
  contact: SiteContent["site"]["contact"]
}) {
  const currentYear = new Date().getFullYear()
  const [email, setEmail] = useState("")
  const [isSubscribing, setIsSubscribing] = useState(false)
  const { toast } = useToast()

  const handleSubscribe = async () => {
    if (!email || !email.includes("@")) {
      toast({ title: "Invalid Email", description: "Please enter a valid email address.", variant: "destructive" })
      return
    }
    setIsSubscribing(true)
    try {
      await emailjs.send(
        contact.emailjs.serviceId,
        contact.emailjs.templateId,
        { user_email: email, message: "Newsletter subscription request", subject: "Newsletter Subscription", user_name: "Subscriber" },
        contact.emailjs.publicKey,
      )
      toast({ title: "Subscribed!", description: "Thank you for subscribing to my newsletter." })
      setEmail("")
    } catch (error) {
      console.error("Subscription error:", error)
      toast({ title: "Subscription Failed", description: "Please try again later or contact me directly.", variant: "destructive" })
    } finally {
      setIsSubscribing(false)
    }
  }

  return (
    <footer className="border-t py-12">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-4">
            <h3 className="text-lg font-bold">{name}</h3>
            <p className="text-sm text-muted-foreground">{footer.blurb}</p>
          </div>
          <div className="space-y-4">
            <h3 className="text-lg font-bold">Quick Links</h3>
            <ul className="space-y-2 text-sm">
              <li><a href="#about" className="hover:text-primary transition-colors">About Me</a></li>
              <li><a href="#skills" className="hover:text-primary transition-colors">Skills</a></li>
              <li><a href="#projects" className="hover:text-primary transition-colors">Projects</a></li>
              <li><a href="#certifications" className="hover:text-primary transition-colors">Certifications</a></li>
              <li><a href="#contact" className="hover:text-primary transition-colors">Contact</a></li>
              <li>
                <a href={footer.blogUrl} target="_blank" rel="noopener noreferrer" className="hover:text-primary transition-colors">
                  {footer.blogLabel}
                </a>
              </li>
            </ul>
          </div>
          <div className="space-y-4">
            <h3 className="text-lg font-bold">Connect With Me</h3>
            <div className="flex flex-wrap gap-3">
              {social.map((item) => {
                const Icon = ICONS[item.id as keyof typeof ICONS]
                const external = item.href.startsWith("http")
                if (!Icon) {
                  return (
                    <Button key={item.id} variant="outline" size="sm" asChild>
                      <a href={item.href} target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined}>
                        {item.label}
                      </a>
                    </Button>
                  )
                }
                return (
                  <Button key={item.id} variant="outline" size="icon" asChild>
                    <a href={item.href} target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined} aria-label={item.label}>
                      <Icon className="h-4 w-4" />
                    </a>
                  </Button>
                )
              })}
            </div>
            <p className="text-sm text-muted-foreground">{footer.newsletter}</p>
            <div className="flex gap-2">
              <Input type="email" placeholder="Your email" value={email} onChange={(event) => setEmail(event.target.value)} className="flex-grow" />
              <Button onClick={handleSubscribe} disabled={isSubscribing}>{isSubscribing ? "Subscribing..." : "Subscribe"}</Button>
            </div>
          </div>
        </div>
        <div className="border-t mt-8 pt-8 flex flex-col md:flex-row justify-between items-center">
          <p className="text-sm text-muted-foreground mb-4 md:mb-0">© {currentYear} {name}. All rights reserved.</p>
          <p className="text-sm text-muted-foreground">{footer.builtWith}</p>
        </div>
      </div>
    </footer>
  )
}
