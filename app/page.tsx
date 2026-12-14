import About from "@/components/about"
import BlogPreview from "@/components/blog-preview"
import Contact from "@/components/contact"
import ElevatorPitch from "@/components/elevator-pitch"
import Footer from "@/components/footer"
import Hero from "@/components/hero"
import Journeys from "@/components/journeys"
import Navbar from "@/components/navbar"
import Projects from "@/components/projects"
import ScrollToTop from "@/components/scroll-to-top"
import Skills from "@/components/skills"
import Testimonials from "@/components/testimonials"
import { Toaster } from "@/components/ui/toaster"
import { loadContent } from "@/lib/content/load"

export default function Home() {
  const content = loadContent()

  return (
    <>
      <Navbar name={content.site.hero.name} links={content.site.nav} />
      <main className="bg-background pt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 overflow-hidden">
          <Hero hero={content.site.hero} social={content.site.social} />
          <About about={content.site.about} />
          <ElevatorPitch elevator={content.site.elevator} />
          <Journeys experience={content.experience} education={content.education} />
          <Skills skills={content.skills} certifications={content.certifications} qualities={content.qualities} />
          <Projects projects={content.projects} />
          <Testimonials testimonials={content.testimonials} />
          <BlogPreview articles={content.articles} blogUrl={content.site.footer.blogUrl} />
          <Contact contact={content.site.contact} social={content.site.social} />
        </div>
      </main>
      <Footer name={content.site.hero.name} footer={content.site.footer} social={content.site.social} contact={content.site.contact} />
      <ScrollToTop />
      <Toaster />
    </>
  )
}
