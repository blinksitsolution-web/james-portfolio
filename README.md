# James Ackah-Blay — portfolio

Personal site for James Ackah-Blay, a GRC analyst working in information security, IT risk, and compliance, with hands-on AWS cloud and infrastructure experience. Based in Ghana and open to remote work and relocation.

The public pages read structured copy from `content/*.json`. `/admin` opens on an overview of real visits, CV downloads, and visitor locations, and the same screen edits the copy and can commit it back to `main`, which triggers a Vercel redeploy.

## Stack

- Next.js 15 (App Router) and React 19
- TypeScript
- Tailwind CSS
- Zod for the content schema

## Local development

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

Fill in `ADMIN_PASSWORD` and `ADMIN_SESSION_SECRET` in `.env.local` before using `/admin`. Without `GITHUB_TOKEN`, saves write the JSON files on disk so you can review them locally. Set `GITHUB_TOKEN`, `GITHUB_REPO`, and `GITHUB_BRANCH` when you want saves to commit to GitHub.

```bash
pnpm test
pnpm typecheck
pnpm lint
pnpm build
```

## Deployment

The repo is set up for Vercel’s Next.js preset. `vercel.json` sets the install and build commands to pnpm. No custom output directory is required.

Import the GitHub repository in Vercel, leave the framework as Next.js, and add the environment variables from `.env.example`. Production saves need the GitHub token. After a save, the live site updates about a minute later, once Vercel finishes the new deployment.

Day-to-day editing is described in [ADMIN.md](./ADMIN.md).

## Content

Editable sections live in `content/`:

| File | What it drives |
| --- | --- |
| `site.json` | SEO, hero, about, elevator pitch, contact, footer, navigation, social links |
| `experience.json` | Roles |
| `education.json` | Degrees, diploma, and training |
| `certifications.json` | Active, expired, and training credentials |
| `skills.json` | Categories and proficiency |
| `projects.json` | Cloud and infrastructure projects |
| `testimonials.json` | Quotes |
| `articles.json` | Medium posts |
| `qualities.json` | Professional qualities |

The printable CV at `/cv` is generated from the same files. It does not include a phone number.
