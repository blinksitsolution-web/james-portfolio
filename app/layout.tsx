import type { Metadata } from "next"
import type { ReactNode } from "react"
import { Inter } from "next/font/google"
import "./globals.css"
import VisitTracker from "@/components/visit-tracker"
import { ThemeProvider } from "@/components/theme-provider"
import { loadContent } from "@/lib/content/load"

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
})

export function generateMetadata(): Metadata {
  const { site } = loadContent()
  return {
    title: site.seo.title,
    description: site.seo.description,
  }
}

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning className="dark">
      <body className={inter.className}>
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false} disableTransitionOnChange>
          <VisitTracker />
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}
