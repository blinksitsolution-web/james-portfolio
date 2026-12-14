# Admin dashboard

`/admin` edits the portfolio and commits the result to GitHub. Vercel’s GitHub integration then rebuilds the site. A successful save tells you the live site updates in about a minute.

## One-time setup

### 1. Create a GitHub token

1. Open GitHub → Settings → Developer settings → Fine-grained personal access tokens.
2. Create a token that can access only `blinksitsolution-web/james-portfolio`.
3. Repository permission: **Contents: Read and write**. Nothing else is required.
4. Copy the token once. It is `GITHUB_TOKEN`. Do not put it in the repository or in any client-side code.

### 2. Add Vercel environment variables

In the Vercel project, set these for Production (and Preview, if you want the dashboard there too):

| Variable | Value |
| --- | --- |
| `ADMIN_PASSWORD` | A long password you will type at `/admin/login` |
| `ADMIN_SESSION_SECRET` | A different long random string. It signs the session cookie. |
| `GITHUB_TOKEN` | The fine-grained token from step 1 |
| `GITHUB_REPO` | `blinksitsolution-web/james-portfolio` |
| `GITHUB_BRANCH` | `main` |

Redeploy after saving the variables so the running app can see them. `.env.example` lists the same names.

The session cookie is `httpOnly`. The password, session secret, and GitHub token stay on the server.

### 3. Confirm the Vercel project

- Framework preset: Next.js (auto-detected from the repo).
- Install command: `pnpm install` (also set in `vercel.json`).
- Build command: `pnpm run build`.
- Do not set a custom output directory.

## Insights

`/admin` opens on an overview of real activity. It does not show sample numbers.

- **Visits** are page views of the public site. Admin pages are not counted, and known bots are ignored.
- **Unique visitors** are people with a first-party cookie. The raw IP address is not stored.
- **CV downloads** count clicks on Print CV.
- **Locations** use the country and city Vercel attaches to the request. Locally this stays "Unknown" unless those headers are present. A browser sending Do Not Track is stored as Private.
- Ranges are 7, 30, and 90 days, compared with the previous period.

On your own machine the counts are saved in `data/analytics.json`, which is not committed. On Vercel the filesystem does not keep that file. Add a Redis store and set `KV_REST_API_URL` and `KV_REST_API_TOKEN` (Vercel fills these in when you connect KV or Upstash) so the numbers survive the next deployment.

## Day to day

1. Open `/admin/login` and enter `ADMIN_PASSWORD`.
2. The page is `noindex` and is disallowed in `robots.txt`.
3. Pick a section. You can add, edit, reorder (Up/Down), and delete entries.
4. To replace a photo, open **Images & video**, set the path (for example `public/profile4.png`), choose the file, then Save. Use the same path the page already references, such as the hero image path.
5. Save validates the content against the schema before any commit. A phone number in the copy is rejected.
6. On success you should see: **Saved. The live site updates in about a minute.**

Login attempts are rate-limited (five failures, then a 15-minute wait for that address).

### Large videos

GitHub rejects files over 100 MB. The dashboard blocks anything over about 95 MB and asks you to confirm files over 50 MB, because large videos slow clones and Vercel builds.

Vercel’s serverless request limit is about 4.5 MB. Photos upload through the dashboard. A video larger than that often fails the request even though GitHub could store it. For those files, commit them under `public/` in git and point the elevator-pitch (or other) path at the filename. The current elevator pitch is `public/elevated pitch.mp4`.

### Local editing without GitHub

Leave `GITHUB_TOKEN` unset and run `pnpm dev`. Saves write `content/*.json` and uploaded files onto disk. They are not deployed until those files are committed. Production refuses to save if the GitHub variables are missing, unless `CONTENT_WRITE_MODE=local` is set.

## What the dashboard does on save

1. Checks the signed session cookie.
2. Validates every content file with the Zod schema in `lib/content/schema.ts`.
3. Creates Git blobs for the changed JSON and any uploaded media.
4. Commits them onto `GITHUB_BRANCH` (normally `main`) with the GitHub git database API.
5. Vercel redeploys that commit.
