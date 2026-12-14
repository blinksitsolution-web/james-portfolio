"use client"

import { useEffect, useState } from "react"
import { QuoteIcon } from "lucide-react"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import type { SiteContent } from "@/lib/content/schema"

export default function Testimonials({ testimonials }: { testimonials: SiteContent["testimonials"] }) {
  const [activeIndex, setActiveIndex] = useState(0)

  useEffect(() => {
    if (testimonials.length === 0) return
    const interval = setInterval(() => {
      setActiveIndex((current) => (current + 1) % testimonials.length)
    }, 5000)
    return () => clearInterval(interval)
  }, [testimonials.length])

  return (
    <section id="testimonials" className="py-16 scroll-mt-20">
      <div className="space-y-6">
        <div className="space-y-2">
          <h2 className="text-3xl font-bold tracking-tight">Client Testimonials</h2>
          <div className="w-20 h-1 bg-primary rounded"></div>
        </div>

        <div className="relative mt-8 h-[350px] sm:h-[250px]">
          {testimonials.map((testimonial, index) => (
            <div
              key={testimonial.id}
              className={cn(
                "absolute w-full transition-all duration-500 ease-in-out",
                index === activeIndex
                  ? "opacity-100 translate-x-0 z-20"
                  : index === (activeIndex + 1) % testimonials.length
                    ? "opacity-0 translate-x-full z-10"
                    : "opacity-0 -translate-x-full z-10",
              )}
            >
              <Card className="border-0 shadow-md">
                <CardContent className="pt-6">
                  <QuoteIcon className="h-8 w-8 text-primary/20 mb-2" />
                  <p className="text-lg italic">{testimonial.quote}</p>
                </CardContent>
                <CardFooter>
                  <div>
                    <p className="font-semibold">{testimonial.author}</p>
                    <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                  </div>
                </CardFooter>
              </Card>
            </div>
          ))}
        </div>

        <div className="flex justify-center gap-2 mt-4">
          {testimonials.map((testimonial, index) => (
            <button
              key={testimonial.id}
              onClick={() => setActiveIndex(index)}
              className={`w-3 h-3 rounded-full transition-all ${index === activeIndex ? "bg-primary" : "bg-primary/20"}`}
              aria-label={`Go to testimonial ${index + 1}`}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
