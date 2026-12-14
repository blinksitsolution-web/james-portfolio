"use client"

import { useEffect } from "react"
import { usePathname } from "next/navigation"

export default function VisitTracker() {
  const pathname = usePathname()

  useEffect(() => {
    if (!pathname || pathname.startsWith("/admin")) return
    const key = `portfolio-view:${pathname}`
    if (sessionStorage.getItem(key)) return
    sessionStorage.setItem(key, "1")
    void fetch("/api/analytics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "pageview", path: pathname, referrer: document.referrer }),
      keepalive: true,
    })
  }, [pathname])

  return null
}
