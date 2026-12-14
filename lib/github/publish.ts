import { CONTENT_FILE_NAMES, contentFilePath, type ContentFileName, type SiteContent } from "../content/schema"
import { assertSafeRepoPath, mediaWarning } from "../media"

export type GitHubConfig = {
  token: string
  repo: string
  branch: string
}

export type PublishFile = {
  path: string
  content: Buffer
}

type FetchLike = typeof fetch

export function githubConfigFromEnv(env: NodeJS.ProcessEnv = process.env): GitHubConfig | null {
  const token = env.GITHUB_TOKEN
  const repo = env.GITHUB_REPO
  const branch = env.GITHUB_BRANCH || "main"
  if (!token || !repo) return null
  if (!/^[^/\s]+\/[^/\s]+$/.test(repo)) {
    throw new Error("GITHUB_REPO must look like owner/name")
  }
  return { token, repo, branch }
}

export async function publishToGitHub(
  config: GitHubConfig,
  files: PublishFile[],
  message: string,
  fetchImpl: FetchLike = fetch,
) {
  if (files.length === 0) throw new Error("Nothing to commit")
  for (const file of files) assertSafeRepoPath(file.path)

  const [owner, repo] = config.repo.split("/")
  const api = `https://api.github.com/repos/${owner}/${repo}`
  const headers = {
    Authorization: `Bearer ${config.token}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "Content-Type": "application/json",
    "User-Agent": "james-portfolio-admin",
  }

  const ref = await ghJson(fetchImpl, `${api}/git/ref/heads/${encodeURIComponent(config.branch)}`, { headers })
  const parentSha = ref.object?.sha as string
  if (!parentSha) throw new Error("GitHub did not return the branch commit")

  const parent = await ghJson(fetchImpl, `${api}/git/commits/${parentSha}`, { headers })
  const baseTree = parent.tree?.sha as string
  if (!baseTree) throw new Error("GitHub did not return the base tree")

  const tree = []
  for (const file of files) {
    const blob = await ghJson(fetchImpl, `${api}/git/blobs`, {
      method: "POST",
      headers,
      body: JSON.stringify({ content: file.content.toString("base64"), encoding: "base64" }),
    })
    tree.push({ path: file.path, mode: "100644", type: "blob", sha: blob.sha })
  }

  const nextTree = await ghJson(fetchImpl, `${api}/git/trees`, {
    method: "POST",
    headers,
    body: JSON.stringify({ base_tree: baseTree, tree }),
  })

  const commit = await ghJson(fetchImpl, `${api}/git/commits`, {
    method: "POST",
    headers,
    body: JSON.stringify({ message, tree: nextTree.sha, parents: [parentSha] }),
  })

  const update = await fetchImpl(`${api}/git/refs/heads/${encodeURIComponent(config.branch)}`, {
    method: "PATCH",
    headers,
    body: JSON.stringify({ sha: commit.sha }),
  })
  if (!update.ok) {
    throw new Error(
      update.status === 422
        ? "The branch changed while saving. Reload the dashboard and try again."
        : `GitHub refused to update ${config.branch} (${update.status})`,
    )
  }

  return { commitSha: commit.sha as string }
}

export function contentToPublishFiles(content: SiteContent): PublishFile[] {
  return CONTENT_FILE_NAMES.map((name) => ({
    path: contentFilePath(name),
    content: Buffer.from(`${JSON.stringify(content[name], null, 2)}\n`, "utf8"),
  }))
}

export async function readContentFromGitHub(config: GitHubConfig, fetchImpl: FetchLike = fetch): Promise<Record<ContentFileName, unknown>> {
  const [owner, repo] = config.repo.split("/")
  const headers = {
    Authorization: `Bearer ${config.token}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "james-portfolio-admin",
  }
  const data = {} as Record<ContentFileName, unknown>
  for (const name of CONTENT_FILE_NAMES) {
    const url = `https://api.github.com/repos/${owner}/${repo}/contents/${contentFilePath(name)}?ref=${encodeURIComponent(config.branch)}`
    const body = await ghJson(fetchImpl, url, { headers })
    if (body.encoding !== "base64" || typeof body.content !== "string") {
      throw new Error(`GitHub returned an unexpected payload for ${name}.json`)
    }
    const json = Buffer.from(body.content.replace(/\n/g, ""), "base64").toString("utf8")
    data[name] = JSON.parse(json)
  }
  return data
}

export function warningsForMedia(files: { path: string; bytes: number }[]) {
  return files.flatMap((file) => {
    const warning = mediaWarning(file.path, file.bytes)
    return warning ? [warning] : []
  })
}

async function ghJson(fetchImpl: FetchLike, url: string, init: RequestInit) {
  const response = await fetchImpl(url, init)
  if (!response.ok) {
    const pathname = new URL(url).pathname
    throw new Error(`GitHub request failed (${response.status}) for ${pathname}`)
  }
  return response.json() as Promise<Record<string, any>>
}
