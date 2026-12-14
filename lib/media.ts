const ALLOWED_EXTENSIONS = new Set(["png", "jpg", "jpeg", "webp", "gif", "svg", "mp4", "webm", "pdf", "woff", "woff2"])

export const GITHUB_WARN_BYTES = 50 * 1024 * 1024
export const GITHUB_MAX_BYTES = 95 * 1024 * 1024
export const REQUEST_WARN_BYTES = 4 * 1024 * 1024

export function assertSafeRepoPath(filePath: string) {
  if (!filePath || filePath.startsWith("/") || filePath.includes("\\") || filePath.split("/").includes("..")) {
    throw new Error(`Unsafe path: ${filePath}`)
  }
  const allowed =
    /^content\/(site|experience|education|skills|certifications|qualities|projects|testimonials|articles)\.json$/.test(filePath) ||
    filePath.startsWith("public/")
  if (!allowed) throw new Error(`Refusing to commit ${filePath}`)
  if (filePath.startsWith("public/")) assertMediaPath(filePath)
}

export function assertMediaPath(filePath: string) {
  const normalized = filePath.trim().replace(/\\/g, "/").replace(/^\/+/, "")
  if (!normalized.startsWith("public/") || normalized.split("/").some((part) => part === ".." || part === "." || part === "")) {
    throw new Error("Media must be stored under public/ with a filename")
  }
  const extension = normalized.split(".").pop()?.toLowerCase() ?? ""
  if (!ALLOWED_EXTENSIONS.has(extension)) {
    throw new Error(`Unsupported media type .${extension}`)
  }
  return normalized
}

export function mediaWarning(filePath: string, bytes: number) {
  const mb = (bytes / (1024 * 1024)).toFixed(1)
  if (bytes > GITHUB_MAX_BYTES) {
    throw new Error(
      `${filePath} is ${mb}MB. GitHub rejects files over 100MB, so this file cannot be stored in the repository.`,
    )
  }
  if (bytes > GITHUB_WARN_BYTES) {
    return `${filePath} is ${mb}MB. GitHub's hard limit is 100MB, and files this large slow down clones and Vercel builds.`
  }
  if (bytes > REQUEST_WARN_BYTES) {
    return `${filePath} is ${mb}MB. The dashboard can replace images directly. Videos this large often exceed Vercel's 4.5MB request limit — commit those files in public/ if the upload fails.`
  }
  return null
}
