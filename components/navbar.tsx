"use client"

import { useEffect, useState, type MouseEvent } from "react"
import { Menu, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ModeToggle } from "./mode-toggle"
import type { SiteContent } from "@/lib/content/schema"

export default function Navbar({ name, links }: { name: string; links: SiteContent["site"]["nav"] }) {
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [activeSection, setActiveSection] = useState("hero")
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const checkIfMobile = () => setIsMobile(window.innerWidth < 768)
    checkIfMobile()
    window.addEventListener("resize", checkIfMobile)
    return () => window.removeEventListener("resize", checkIfMobile)
  }, [])

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10)
      const sections = document.querySelectorAll("section[id]")
      const scrollPosition = window.pageYOffset + 100
      for (const section of sections) {
        const sectionTop = (section as HTMLElement).offsetTop
        const sectionHeight = (section as HTMLElement).offsetHeight
        const sectionId = section.getAttribute("id") as string
        if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
          setActiveSection(sectionId)
        }
      }
    }
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  const scrollToSection = (event: MouseEvent<HTMLAnchorElement>, sectionId: string) => {
    if (sectionId.startsWith("http") || sectionId.startsWith("/")) return
    event.preventDefault()
    const section = document.getElementById(sectionId)
    if (!section) return
    const y = section.getBoundingClientRect().top + window.pageYOffset - 80
    window.scrollTo({ top: y, behavior: "smooth" })
    setIsMenuOpen(false)
  }

  return (
    <header className={`fixed top-0 z-50 w-full transition-all duration-300 ${isScrolled ? "bg-background/80 backdrop-blur-md shadow-sm" : "bg-transparent"}`}>
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <a
            href="#"
            className="text-xl font-bold"
            onClick={(event) => {
              event.preventDefault()
              window.scrollTo({ top: 0, behavior: "smooth" })
              setActiveSection("hero")
            }}
          >
            {name}
          </a>

          {isMobile ? (
            <div className="flex items-center gap-2">
              <ModeToggle />
              <Button variant="ghost" size="icon" onClick={() => setIsMenuOpen(!isMenuOpen)} aria-label="Toggle menu">
                {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </Button>
            </div>
          ) : (
            <nav className="flex items-center gap-6">
              {links.map((link) => (
                <a
                  key={link.id}
                  href={link.href}
                  className={`text-sm font-medium transition-colors ${activeSection === link.id ? "text-primary font-semibold" : "hover:text-primary"}`}
                  onClick={(event) => scrollToSection(event, link.id)}
                >
                  {link.name}
                </a>
              ))}
              <ModeToggle />
            </nav>
          )}
        </div>

        {isMobile && isMenuOpen && (
          <div className="py-4 pb-6 border-t animate-in slide-in-from-top">
            <nav className="flex flex-col space-y-4">
              {links.map((link) => (
                <a
                  key={link.id}
                  href={link.href}
                  className={`text-sm font-medium transition-colors ${activeSection === link.id ? "text-primary font-semibold" : "hover:text-primary"}`}
                  onClick={(event) => scrollToSection(event, link.id)}
                >
                  {link.name}
                </a>
              ))}
            </nav>
          </div>
        )}
      </div>
    </header>
  )
}
