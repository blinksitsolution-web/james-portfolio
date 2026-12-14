import path from "path"
import { fileURLToPath } from "url"

const __dirname = path.dirname(fileURLToPath(import.meta.url))

/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: false,
  },
  images: {
    unoptimized: true,
  },
  outputFileTracingRoot: __dirname,
  outputFileTracingIncludes: {
    "/api/admin/content": ["./content/**/*"],
    "/api/admin/save": ["./content/**/*"],
  },
}

export default nextConfig
