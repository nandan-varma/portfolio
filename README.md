# Portfolio

```sh
pnpm install
pnpm dev
```

Projects and posts are folders under `src/content/` with their own components and images; `pnpm new project <slug>` scaffolds one. See [DESIGN.md](DESIGN.md).

Create a production build with `pnpm build`, then serve it with `pnpm preview` (runs the
Worker and static assets in workerd, the production runtime).

## Hosting (Cloudflare, Free plan)

- **Site:** a Worker with static assets (`wrangler.jsonc`), deployed by Workers Builds on every
  push to `main`. Only `www.nandan.fyi` serves it (no workers.dev or preview URLs). Manual deploy: `pnpm run deploy`.
  Review builds: `pnpm run deploy:staging` deploys the working tree to `staging.nandan.fyi` (separate
  `portfolio-staging` Worker, `noindex` via a zone header rule, no analytics).
  Pages, markdown twins, OG images and fonts are static files, so serving them costs nothing.
  The Worker (`src/worker.ts`) only runs for `/resume`, `/resume/apple`, `/cv` and the PostHog
  proxy at `/t/*`.
- **Headers:** `public/_headers`.
- **Zone rules:** `node scripts/cloudflare-zone.mjs` applies the `Accept: text/markdown` rewrite
  rules and the `nandan.fyi` / `nandanvarma.com` redirects to `www.nandan.fyi`.
- **Files:** resumes, screenshots and videos live in the `portfolio-files` R2 bucket at
  `https://files.nandan.fyi`. Upload with `helpers files put <file> [key]` (prints the URL; a key
  ending in `/` gets a random name) and delete with `helpers files rm <key>`. Resumes live at the
  keys `resume` (`/resume` and `/cv`) and `resume/apple`; the resume builder publishes them with
  `--publish`. No deploy needed.
- **Analytics:** PostHog reports only from production builds (`WORKERS_CI_BRANCH=main`). Set
  `PUBLIC_POSTHOG_KEY` (and optionally `POSTHOG_API_KEY` for source maps) as build variables.

## LLM-readable content

`/llms.txt` (index), `/llms-full.txt` (everything in one file) and a `.md` twin of every page are
generated at build time. Agents that send `Accept: text/markdown` get the twin at the page's own
URL. Search engines and AI assistants are allowed in `public/robots.txt`.

## Browser regression checks

```sh
pnpm exec playwright install chromium
pnpm test:e2e   # builds, then runs the tests against `wrangler dev`
```

To use an installed browser, set `CHROME_PATH` to its executable when running
`pnpm test:e2e`. Tests run in desktop, phone and landscape viewports, cover analytics
events and WCAG 2.2 AA (axe) on every page type, and block PostHog requests so synthetic
traffic never reaches production analytics.
