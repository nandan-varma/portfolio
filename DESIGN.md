# Design system

How nandan.fyi looks, moves and is built. Read this before adding a page, an entry, a component or a token.

## Principles

1. **Show, don't tell.** Visuals and numbers carry a page; text supports them. Cards show a cover, a title and one line. Lists show names. Detail lives one click deeper.
2. **One accent, used sparingly.** Ink on paper, with the orange accent only for marks: focus, the current page, a hover underline, the status dot.
3. **Quiet motion with meaning.** Things move to show where they came from (a project title travels from its card into the page header) or that something happened (copied). Nothing moves for decoration, and with reduced motion nothing moves at all.
4. **Every page is a document.** Static HTML, no client-side router, JavaScript only where a page needs it.

## Layout

- `src/components/layout/Layout.astro` wraps every page: head, skip link, sticky header, `<main>`, footer. Pages pass `title`, `description`, `image` and optional `bodyAttributes` (analytics page events) and `quietFooter` (hides the footer call to action).
- Width: `container-page` (72rem with 1.25rem / 2rem gutters) for page sections. Reading text is a 42rem column. List pages use `max-w-4xl`.
- Vertical rhythm: section gaps of `mt-24 sm:mt-32`; page intros `pt-16 sm:pt-24`.
- Page intro pattern: `eyebrow` (mono, muted) → `text-title` or `text-display` heading → one short muted line.

## Tokens

`src/styles/tokens.css` is the one source for color, type, radius, shadow and motion. Light is the default; dark overrides the same names under `prefers-color-scheme`, so components never branch on the theme.

| Group | Tokens | Use |
|---|---|---|
| Surfaces | `bg`, `surface`, `subtle` | page, cards, fills and hover rows |
| Text | `ink`, `muted`, `faint` | content; secondary (≥ 6:1); decoration and icons only |
| Lines | `line`, `line-strong` | dividers and borders; hover borders |
| Accent | `accent`, `accent-ink`, `accent-soft` | marks; accent text (≥ 5:1); tints |
| Type | `font-sans` (Geist), `font-mono` (Geist Mono), `text-display`, `text-title` | everything; labels, metadata and code; hero; page titles |
| Shape | `rounded-sm` … `rounded-xl`, `shadow-card` | cards are `rounded-xl`, buttons are pills |
| Motion | `ease-out-quart`, `ease-in-out-soft`, `--duration-fast/base/slow` | 150ms state changes, 220ms hovers, 480ms entrances |

Use a token wherever one fits. Need a new shared value? Add it to `tokens.css` and document it here. One-off colors that only mean something inside one diagram (a brand mark) can stay in that component.

## Components

Shared building blocks live in `src/components/`:

- `ui/ProjectCard.astro`: cover, kind · year, title, one line. `wide` puts the cover beside the text.
- `ui/Cover.astro`: a project's screenshot or code sample, inset in a dotted frame that shifts on hover.
- `ui/ProjectList.astro`, `ui/PostList.astro`: dense lists grouped or dated; `compact` hides descriptions.
- `ui/SectionHeader.astro`, `ui/CopyEmail.astro`, `ui/Icon.astro` (Lucide geometry; add icons there).
- `article/ArticleBody.astro`: the prose column, a contents list on wide screens for pages with 3+ sections, and the end-of-article analytics marker.
- Global classes in `src/styles/global.css`: `btn btn-primary`, `btn btn-secondary`, `link`, `eyebrow`, `arrow` / `arrow-ne` (nudge on hover inside `a`, `button` or `.group`), `rise` (entrance, stagger with `style="--i: n"`). Long-form styles are `.prose` in `src/styles/prose.css`.

## Content entries

Every project and post is a folder, and everything that only it uses lives inside it:

```
src/content/project/<slug>/        src/content/blog/<slug>/
  index.mdx      text and frontmatter (required)
  assets/        cover and images used only here
  components/    explanation components used only here
```

- The folder name is the URL. Renaming a folder changes a public URL.
- `pnpm new project <slug>` / `pnpm new blog <slug>` scaffolds one (projects start unpublished, posts as drafts).
- An entry imports only from its own folder and from the shared layer (`@/components`, `@/lib`, `@/styles`), never from another entry. When a second entry needs a component, move it to `src/components/`.
- Project frontmatter: `description` is one sentence (≤ 160 characters); `kind` is two or three words; `stack` lists up to six technologies; `metrics` holds up to three real, checkable numbers.
- **Covers.** Every featured project needs one. A product with a screen gets `cover: ./assets/cover.jpg` and a `coverAlt`; capture it from the live site with `pnpm cover <slug> <url> [--press <key>] [--wait <ms>]`. A project without a screen gets `coverCode` with a short, real snippet from its repo and the file it came from.
- Featured projects and their order: `FEATURED_PROJECTS` in `src/lib/projectOrder.ts`. The rest sort newest first.

## Writing

First person, plain words, short sentences, concrete details. Open with why the thing exists. Explain one to three interesting ideas instead of listing features. No em-dashes, no "not just X but Y", no filler adjectives (robust, seamless, powerful, comprehensive). Every number must be checkable in the repo.

## Explanation components

Diagrams, interactive demos and animated stats inside posts and project pages.

- **Astro first.** Use `.astro` unless it reacts to input after load. Interactive ones are Preact (`.tsx`) hydrated with `client:visible`.
- **Tokens only**, so they work in light and dark. Data and labels in `font-mono` or `tabular-nums`.
- **Motion:** animate `transform` and `opacity`; honor `prefers-reduced-motion` in CSS (`motion-safe:`) and in JS (show the final state, start no timers).
- **No layout shift:** reserve the component's size before it hydrates. No horizontal overflow at 360px. Touch targets ≥ 44px.
- **Readable without it.** Markdown twins and `/llms.txt` drop components, so the surrounding prose must make the point.

## Images and media

- Images used by one entry go in its `assets/` folder and are imported (or set as `cover`). They ship as hashed static assets with immutable caching.
- Site-wide files (favicon, fonts) stay in `public/`. Video and large media go to R2 at `https://files.nandan.fyi` (`helpers files put <file> [key]`).
- Screenshots are JPEG from `pnpm cover`; other images WebP or AVIF at 2× their display size.

## Analytics

Declare events in markup with `clickEvent()` / `pageEvent()` from `src/lib/analyticsEvents.ts` (typed). `src/lib/analytics.ts` also records page views, outbound links, `email_copied` and `article_finished`. Don't call PostHog directly.

## Quirks that break theming (read before changing styles)

Each of these has bitten, or would bite, this setup. Versions: Astro 7, Tailwind CSS 4, Shiki through Astro.

- **Tokens use `@theme static`, never `@theme inline`.** Plain `@theme` makes utilities reference the variable (`color: var(--color-ink)`), which is what lets the dark block in `tokens.css` swap values. `inline` bakes the light value into every utility and dark mode silently stops working. `static` keeps every token in the CSS even when no utility uses it; since Tailwind 4.0.5, unused theme variables are dropped otherwise, which breaks `var(--token)` in inline styles, Preact islands and scoped `<style>` blocks.
- **Dark mode is `prefers-color-scheme` only.** Tokens switch in a media query and Tailwind's `dark:` variant follows the same media query. Adding a manual theme toggle means redefining the tokens under a `[data-theme="dark"]` selector and declaring `@custom-variant dark` to match. Do both, or half the site ignores the toggle.
- **Don't hardcode colors in components.** `bg-white`, `text-zinc-500` and hex values look right in one theme only. The one exception is the OG image template (`src/pages/og/[...route].ts`): Takumi can't read CSS variables, so it repeats the light hex values; keep those in sync with `tokens.css` by hand.
- **Shiki renders inline colors.** Code blocks get the light color inline plus a `--shiki-dark` variable per token (`defaultColor: "light"` in `astro.config.mjs`). The dark swap is a CSS rule with `!important` (`src/styles/prose.css`, and the cover style in `ui/Cover.astro`), because inline styles otherwise win. The `<Code>` component does not inherit `markdown.shikiConfig`; pass `themes` and `defaultColor` to it explicitly.
- **Astro `<style>` is scoped.** It only reaches elements written in that component's own template. To style markup rendered by a child component (`<Code>`, `<Content />`, a slot), use `:global(...)` inside the selector, as `Cover.astro` does.
- **Tailwind only sees whole class names.** Classes are found by scanning source files, so build them from complete strings (`class:list={[wide && "lg:p-10"]}`), never by concatenating fragments (`"lg:p-" + size`). MDX and `.tsx` files under `src/` are scanned automatically.
- **View transition names must be unique per page.** A duplicate `view-transition-name` makes the browser skip the transition entirely. Project titles use `project-<id>` and posts `post-<id>`, so never render the same project as a card and as a list row on one page. Both pages need the `@view-transition` rule, which `global.css` provides for every page. Don't add Astro's `<ClientRouter />`: it replaces native navigation, breaks the per-page analytics and needs `astro:page-load` listeners everywhere.
- **Scripts run once per page load.** Without a client router, a bundled `<script>` in an `.astro` file runs on every full page load; no `astro:page-load` listener is needed. `is:inline` scripts are not bundled or deduplicated, so they repeat per component instance.
- **Islands render twice.** A `client:visible` island shows its server HTML until it hydrates when scrolled into view. If the server render starts invisible or at zero (fades, count-ups), readers without JavaScript and crawlers see that state. Reserve the island's size so hydration doesn't shift layout.
- **Fonts.** The `<link rel="preload">` URLs in `Head.astro` must match the `@font-face` URLs in `global.css` exactly, with `crossorigin`, or the browser downloads each font twice.
- **Images are not transformed.** The Cloudflare adapter uses the passthrough image service, so `<Image>` and `cover` images ship as captured. Export them at the size they display (2× for retina) yourself.
- **Prefetch.** Every same-site link prefetches on hover (`prefetch` in `astro.config.mjs`). Add `data-astro-prefetch="false"` to links that shouldn't, such as anything that changes state or redirects to a tracked download.
## Checks

`pnpm check` (types and frontmatter), `pnpm build`, `pnpm test:e2e` (analytics, navigation and WCAG 2.2 AA with axe on every page type, in desktop, phone and landscape viewports).