"use client"

import { useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export default function AdminLoginPage() {
  const router = useRouter()
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [pending, setPending] = useState(false)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setPending(true)
    setError("")
    const response = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    })
    const body = (await response.json().catch(() => ({}))) as { error?: string }
    setPending(false)
    if (!response.ok) {
      setError(body.error || "Sign-in failed")
      return
    }
    router.push("/admin")
    router.refresh()
  }

  return (
    <main className="grid min-h-screen bg-[#090909] text-zinc-100 lg:grid-cols-[1.1fr_0.9fr]">
      <section className="hidden flex-col justify-between border-r border-white/10 px-12 py-10 lg:flex">
        <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-zinc-500">James Ackah-Blay</p>
        <div>
          <h1 className="max-w-md text-4xl font-semibold tracking-tight">See who is reading the portfolio.</h1>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-zinc-400">
            Visits, CV downloads, and visitor locations, plus the copy that goes live on the site.
          </p>
        </div>
        <p className="text-xs text-zinc-600">Private. Not indexed.</p>
      </section>
      <section className="flex items-center justify-center px-6 py-16">
        <form onSubmit={submit} className="w-full max-w-sm space-y-6">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-zinc-500 lg:hidden">James Ackah-Blay</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight">Sign in</h2>
            <p className="mt-2 text-sm text-zinc-400">Use the admin password from your Vercel settings.</p>
          </div>
          <div className="space-y-2">
            <label htmlFor="password" className="text-sm text-zinc-300">Password</label>
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="h-11 border-white/10 bg-[#111]"
              required
            />
          </div>
          {error && <p className="text-sm text-red-400">{error}</p>}
          <Button type="submit" className="h-11 w-full" disabled={pending}>
            {pending ? "Signing in..." : "Continue"}
          </Button>
        </form>
      </section>
    </main>
  )
}
