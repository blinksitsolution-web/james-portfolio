"use client"

import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function CvToolbar() {
  return (
    <div className="print-hidden mx-auto flex max-w-3xl items-center justify-between px-6 py-4">
      <Button variant="outline" asChild>
        <Link href="/" className="flex items-center gap-2">
          <ArrowLeft className="h-4 w-4" />
          Back to Portfolio
        </Link>
      </Button>
      <Button onClick={() => window.print()}>Print CV</Button>
    </div>
  )
}
