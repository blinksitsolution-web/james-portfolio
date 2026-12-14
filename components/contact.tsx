"use client"

import { useRef, useState, type FormEvent } from "react"
import emailjs from "@emailjs/browser"
import { AlertCircle, Check, Linkedin, Mail, Send } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import type { SiteContent } from "@/lib/content/schema"

export default function Contact({
  contact,
  social,
}: {
  contact: SiteContent["site"]["contact"]
  social: SiteContent["site"]["social"]
}) {
  const formRef = useRef<HTMLFormElement>(null)
  const [formState, setFormState] = useState({ user_name: "", user_email: "", subject: "", message: "" })
  const [submitStatus, setSubmitStatus] = useState<"idle" | "loading" | "success" | "error">("idle")
  const email = social.find((item) => item.id === "email")
  const linkedin = social.find((item) => item.id === "linkedin")

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setSubmitStatus("loading")
    try {
      await emailjs.sendForm(contact.emailjs.serviceId, contact.emailjs.templateId, formRef.current!, contact.emailjs.publicKey)
      setSubmitStatus("success")
      setTimeout(() => {
        setFormState({ user_name: "", user_email: "", subject: "", message: "" })
        setSubmitStatus("idle")
      }, 3000)
    } catch (error) {
      console.error("Form submission error:", error)
      setSubmitStatus("error")
      setTimeout(() => setSubmitStatus("idle"), 3000)
    }
  }

  return (
    <section id="contact" className="py-16 scroll-mt-20">
      <div className="space-y-6">
        <div className="space-y-2">
          <h2 className="text-3xl font-bold tracking-tight">{contact.heading}</h2>
          <div className="w-20 h-1 bg-primary rounded"></div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card>
            <CardHeader>
              <CardTitle>{contact.title}</CardTitle>
              <CardDescription>{contact.description}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {email && (
                <div className="flex items-center gap-3">
                  <Mail className="h-5 w-5 text-primary" />
                  <a href={email.href} className="text-sm hover:text-primary transition-colors">
                    {email.href.replace("mailto:", "")}
                  </a>
                </div>
              )}
              {linkedin && (
                <div className="flex items-center gap-3">
                  <Linkedin className="h-5 w-5 text-primary" />
                  <a href={linkedin.href} target="_blank" rel="noopener noreferrer" className="text-sm hover:text-primary transition-colors">
                    {linkedin.href.replace("https://www.", "")}
                  </a>
                </div>
              )}
              <div className="mt-8 space-y-4">
                <h3 className="text-lg font-medium">{contact.helpHeading}</h3>
                <ul className="space-y-2">
                  {contact.help.map((item) => (
                    <li key={item} className="flex items-start">
                      <span className="text-primary mr-2">•</span>
                      <span className="text-sm">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{contact.formTitle}</CardTitle>
              <CardDescription>{contact.formDescription}</CardDescription>
            </CardHeader>
            <CardContent>
              {submitStatus === "success" ? (
                <Alert className="bg-green-50 dark:bg-green-950 border-green-200 dark:border-green-900">
                  <Check className="h-4 w-4 text-green-600 dark:text-green-400" />
                  <AlertTitle>Message sent!</AlertTitle>
                  <AlertDescription>Thank you for reaching out. I will respond to your message soon.</AlertDescription>
                </Alert>
              ) : submitStatus === "error" ? (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Error</AlertTitle>
                  <AlertDescription>Something went wrong. Please try again or contact me directly via email.</AlertDescription>
                </Alert>
              ) : (
                <form className="space-y-4" onSubmit={handleSubmit} ref={formRef}>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label htmlFor="user_name" className="text-sm font-medium">Name</label>
                      <Input id="user_name" name="user_name" placeholder="Your name" value={formState.user_name} onChange={(event) => setFormState({ ...formState, user_name: event.target.value })} required />
                    </div>
                    <div className="space-y-2">
                      <label htmlFor="user_email" className="text-sm font-medium">Email</label>
                      <Input id="user_email" name="user_email" type="email" placeholder="Your email" value={formState.user_email} onChange={(event) => setFormState({ ...formState, user_email: event.target.value })} required />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="subject" className="text-sm font-medium">Subject</label>
                    <Input id="subject" name="subject" placeholder="Subject" value={formState.subject} onChange={(event) => setFormState({ ...formState, subject: event.target.value })} required />
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="message" className="text-sm font-medium">Message</label>
                    <Textarea id="message" name="message" placeholder="Your message" rows={5} value={formState.message} onChange={(event) => setFormState({ ...formState, message: event.target.value })} required />
                  </div>
                  <Button type="submit" className="w-full" disabled={submitStatus === "loading"}>
                    {submitStatus === "loading" ? "Sending..." : <>Send Message <Send className="ml-2 h-4 w-4" /></>}
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  )
}
