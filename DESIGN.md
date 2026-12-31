# Design system

How nandan.fyi looks, moves and is built. Read this before adding a page, an entry, a component or a token.

## Principles

1. **Show, don't tell.** Visuals and numbers carry a page; text supports them. A cover shows how the project works, not what its home page looks like. Numbers tell a story (before and after) instead of sitting under sentences. Cards show a cover, a title and one short line; lists show names. Detail lives one click deeper.
2. **One accent, used sparingly.** Ink on paper, with the orange accent only for marks: focus, the current page, a hover underline, the status dot.
3. **Quiet motion with meaning.** Things move to show where they came from (a project title travels from its card into the page header) or that something happened (copied). Nothing moves for decoration, and with reduced motion nothing moves at all.
4. **Every page is a document.** Static HTML, no client-side router, JavaScript only where a page needs it.

## Layout

- `src/components/layout/Layout.astro` wraps every page: head, skip link, sticky header, `<main>`, footer. Pages pass `title`, `description`, `image` and optional `bodyAttributes` (analytics page events) and `quietFooter` (hides the footer call to action).
- Width: every page uses `container-page` (72rem with 1.25rem / 2rem gutters), so all content shares the header's left and right edges; nothing is centered in a narrower box. Reading text is a left-aligned 42rem column. Project and post pages: the header text and body share that column, covers and the results band span the container, and the contents list sits at the right edge (`ArticleBody.astro`).
- Vertical rhythm: section gaps of `mt-24 sm:mt-32`; page intros `pt-16 sm:pt-24`.
- Page intro pattern: `eyebrow` (mono, muted) → `text-title` heading → at most one link. No explanatory sentences: readers know what GitHub, LinkedIn, a resume or RSS is.
- Voice: few words, said the way a person would say them. Section titles are one word (Work, Writing, Experience), links to the rest say "More", the next entry is "Up next". No counts in labels and no marketing phrasing.
- The home hero is the name and the site navigation (Hire me, Resume, Work, Writing), nothing else. On home the header starts empty; scrolling docks each hero item into its header slot (a scroll-driven transform measured by the script in `index.astro`), and the header copy takes over as it lands. The hero and header list the links in the same order, so paths never cross, and the page never rests halfway: when scrolling stops inside the docking range, a script glides it (its own ease-out-quart curve, 480 to 720ms, cancelled by any input) to the end the reader was heading for (CSS scroll snapping was unreliable with trackpad momentum). The range ends where the hero has scrolled away and the Work section sits under the header (its `scroll-margin-top`), so the docked rest is the start of the content, never an empty gap; the tagline fades in the first 40%. Scrolls the browser makes on its own (reload restoration) settle to the nearest end instantly, home turns off scroll anchoring (font loading would otherwise nudge a reload off the top), and the header copies are hidden at rest so nothing flashes before the scroll timeline starts. Navigating moves them through matching `view-transition-name`s (`site-name`, `nav-*`); once docked, the names move to the header copies on `pageswap`, so docked items stay put. Only one copy of each name may exist per page, so the header drops them on home.
- Section headings on home are `quiet` labels, because the cards and lists carry the sections.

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

- `ui/ProjectCard.astro`: cover, kind · year, title, tagline. `wide` puts the cover beside the text and leads with the project's headline number.
- `ui/Cover.astro`: the dotted frame around a project's cover drawing; a size container, so drawings scale with it.
- `cover/Window.astro`: a window or panel for cover drawings (`chrome="mac"` for macOS traffic lights).
- The results band on project pages (`src/pages/projects/[...slug].astro`, math in `src/lib/metrics.ts`).
- `ui/ProjectList.astro`, `ui/PostList.astro`: dense lists grouped or dated; `compact` hides descriptions.
- `ui/SectionHeader.astro` (`quiet` for label-sized headings on the home page), `ui/CopyEmail.astro`, `ui/Icon.astro` (Lucide geometry; add icons there).
- `article/ArticleBody.astro`: the prose column, a contents list on wide screens for pages with 3+ sections, and the end-of-article analytics marker.
- Global classes in `src/styles/global.css`: `btn btn-primary`, `btn btn-secondary`, `link`, `eyebrow`, `arrow` / `arrow-ne` (nudge on hover inside `a`, `button` or `.group`), `rise` (entrance on first load and reload, stagger with `style="--i: n"`; a page reached by navigating enters through the view transition instead). Long-form styles are `.prose` in `src/styles/prose.css`.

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
- Project frontmatter: `description` is one sentence (≤ 160 characters) for the page header, search and share images; `tagline` is the few words a featured card shows (≤ 60); `kind` is two or three words; `stack` lists up to six technologies.

### Covers

Every published project has a cover, and it explains the project at a glance: the mechanism, not the marketing page. PushStack shows `git push` landing as packs in an R2 bucket; RepLog shows a tool call travelling from the Worker to the phone's own SQLite; purgeit shows selected folders being deleted while the reclaimed total rises. A screenshot of a home page says nothing a reader can't guess.

- A cover is `components/Cover.astro` in the entry's folder. `src/lib/covers.ts` finds it by path, so there is nothing to register. Set `coverAlt` to describe what it shows; the build fails without it.
- Draw it as one `<svg class="cv" viewBox="0 0 1600 1000">`. Keep the story inside y 100 to 900 and x 80 to 1520: the frame crops differently on cards and headers. Backgrounds that should fill the frame extend well past the viewBox.
- Colour with the shared classes from `src/components/ui/Cover.astro` (`f-ink`, `f-muted`, `f-faint`, `f-accent`, `f-accent-ink`, `f-soft`, `f-surface`, `f-subtle`, `f-line`, `f-none`, and `s-*` for strokes). Tokens only, so both themes work. `f-accent` marks the one thing that matters.
- Everything in it must be real: real commands, real output, real API fields, real numbers from the repo. Use a real screenshot (an `<image>` from the entry's `assets/`) wherever the product has a screen, and draw the mechanism around it.
- Keep it static: no scripts, no islands. The frame is `inert` and hidden from assistive tech; `coverAlt` speaks for it.
- Each project gets its own animation that shows its own mechanism. Don't reuse one recipe across covers.

### Cover motion

A cover is a short, muted loop of the mechanism at work: a tool call reaching the phone, pen strokes drawing themselves, a viewfinder stepping through film looks, ridges scrolling past a glider. Hover never starts, restarts or changes the story.

- **CSS only.** Keyframes live in the cover's scoped `<style>`, named with a per-project prefix (`rl-`, `hw-`, `pg-`), and every `animation` rule sits inside `@media (prefers-reduced-motion: no-preference)`.
- **The base styles are the resting frame.** Without motion the cover must show the finished story (the page filled, the total reclaimed, the message delivered), so set the end state outside the media query.
- **One seamless loop.** End where you started. Things that scroll are drawn in repeated copies and moved by exactly one copy; shapes that repeat must be periodic over that width.
- **Moving along a path:** use `offset-path: path('…')` with `offset-distance`. Line drawing: `pathLength="1"` with `stroke-dasharray: 1`. Scaling or rotating in place: add `tb` (`transform-box: fill-box`).
- **Counters step.** Use `steps(1, end)` so a number jumps instead of fading through.
- **On screen only.** `src/lib/play.ts` sets `data-live` while a cover is at least a quarter visible; otherwise every animation in it is paused, so off-screen covers cost nothing.
- Hidden projects still use the older HTML covers (`cover/Window.astro`, `src/lib/coverLoop.ts`). Rewrite one as SVG before publishing it again.
- The results band on project pages (`src/pages/projects/[...slug].astro`, math in `src/lib/metrics.ts`).
- `ui/ProjectList.astro`, `ui/PostList.astro`: dense lists grouped or dated; `compact` hides descriptions.
- `ui/SectionHeader.astro` (`quiet` for label-sized headings on the home page), `ui/CopyEmail.astro`, `ui/Icon.astro` (Lucide geometry; add icons there).
- `article/ArticleBody.astro`: the prose column, a contents list on wide screens for pages with 3+ sections, and the end-of-article analytics marker.
- Global classes in `src/styles/global.css`: `btn btn-primary`, `btn btn-secondary`, `link`, `eyebrow`, `arrow` / `arrow-ne` (nudge on hover inside `a`, `button` or `.group`), `rise` (entrance on first load and reload, stagger with `style="--i: n"`; a page reached by navigating enters through the view transition instead). Long-form styles are `.prose` in `src/styles/prose.css`.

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
- Project frontmatter: `description` is one sentence (≤ 160 characters) for the page header, search and share images; `tagline` is the few words a featured card shows (≤ 60); `kind` is two or three words; `stack` lists up to six technologies.

### Covers

Every featured project has a cover, and it explains the project at a glance: the mechanism, not the marketing page. PushStack shows `git push` landing as packs in an R2 bucket; Tallo shows 32 platforms flowing into one JSON result; Meadows shows one program printing the same bytes on three runtimes. A screenshot of a home page says nothing a reader can't guess.

- A cover is `components/Cover.astro` in the entry's folder. `src/lib/covers.ts` finds it by path, so there is nothing to register. Set `coverAlt` to describe what it shows; the build fails without it.
- Build it from `cover/Window.astro` and plain elements. Place things with `style="left: 6%; top: 10%; width: 60%"` (percent of the cover) and size them in `em`. The frame sets `font-size` from its width (`cqw`), so one drawing works on a phone card, a desktop card and the page header.
- Compose like a screenshot: panels start near the top left (6%, 10%) and run off the right or bottom edge. Mark the panel that should move on hover with `cover-lift`.
- Text roles: default ink, `t-muted`, `t-accent` for the one thing that matters, `t-faint` only for punctuation. Tokens only, so both themes work.
- Everything in it must be real: real commands, real output, real API fields, real code from the repo. Use real screenshots wherever the product has a screen: show the mechanism as a drawing and the product as a screenshot in the same cover (PushStack's repository page, Tallo's search, the Meadows playground, crosswind's app frames).
- Keep it static: no scripts, no islands. The frame is `inert` and hidden from assistive tech; `coverAlt` speaks for it.

### Cover motion

A cover is a short, muted video of the project in use: a terminal session against PushStack, postings arriving in Tallo, the providers cycling in SwiftAgentKit, the same output streaming from all three Meadows runtimes, a cursor switching windows in crosswind, a MarsOS boot. Hover never starts, restarts or changes the story.

- **One seamless loop per cover.** The last frame equals the first, so it never restarts, fades or cuts. Lists that scroll (logs, terminals, output) are rendered twice and moved by exactly one copy. Build keyframes with `src/lib/coverLoop.ts` (`ticker`, `during`, `stepped`) and inline them with `motionSafe`.
- **Snappy and real.** Steps of roughly 0.2 to 1.5 s, quick moves (a third of a step or less), real commands, real postings, real output. One clear event at a time.
- **Never cut a line.** A scrolling view is a whole number of lines tall (`calc(n * 1.75em)`, overflow hidden), and every line fits its window's width.
- **Counters step.** An integer custom property interpolates between keyframes; use `steps(1, end)` so a counter jumps from 40 to 50 instead of passing 45.
- **On screen only.** `src/lib/play.ts` sets `data-live` while a cover is at least a quarter visible; otherwise its animations are paused, so off-screen covers cost nothing.
- **Hover is a light lift.** `cover-lift` (the front panel) comes forward and `cover-drift` (the layer behind) eases back, and both return smoothly.
- **Reduced motion:** nothing moves, and the resting frame (the loop's first) tells the whole story.
- The results band on project pages plays once when it scrolls into view (`data-reveal`): bars grow to scale, then the change label lands.
- Rows and cards share one hover language: the title's accent underline draws in (`sweep`), the arrow nudges, the surface tints or lifts.

### Metrics

Up to three numbers, shown under the cover as a results band. Each has a `value` (≤ 10 characters) and a `label` of a few words (≤ 28): "Cold VM boot", not "cold VM boot measured on an M4 baseline".

When the number is the result of real work, give the starting point too, and it renders as a comparison: the result, how much it changed ("13× faster", "21% faster", "20× fewer", "57× higher"), and two bars on one scale.

```yaml
metrics:
  - { value: "~3 s", before: "39 s", label: "Cold repository page" }
  - { value: "0.287", before: "0.005", beforeLabel: "popularity", afterLabel: "learned", label: "Playlist nDCG@20" }
```

Compared values must be a number with an optional `ms`, `s` or `min` (the build fails otherwise). Prefer outcomes (speed, scale, use) over test counts. Wide featured cards show the first comparison, or the first number, beside the cover.
- Featured projects and their order: `FEATURED_PROJECTS` in `src/lib/projectOrder.ts`. The rest sort newest first.

## Writing

First person, plain words, short sentences, concrete details. Open with why the thing exists. Explain one to three interesting ideas instead of listing features. No em-dashes, no "not just X but Y", no filler adjectives (robust, seamless, powerful, comprehensive). Every number must be checkable in the repo.

## Explanation components

Diagrams, interactive demos and animated stats inside posts and project pages.

- **Astro first.** Use `.astro` unless it reacts to input after load. Interactive ones are Preact (`.tsx`) hydrated with `client:visible`.
- **Tokens only**, so they work in light and dark. Data and labels in `font-mono` or `tabular-nums`.
- **Motion:** animate `transform` and `opacity`; honor `prefers-reduced-motion` in CSS (`motion-safe:`) and in JS (show the final state, start no timers). Looping widgets run like a muted video: only while on screen and in a visible tab (`useLoop` in the entry's `motion.ts`, which also sets `data-live` so CSS loops inside can pause).
- **No layout shift:** reserve the component's size before it hydrates. No horizontal overflow at 360px. Touch targets ≥ 44px.
- **Readable without it.** Markdown twins and `/llms.txt` drop components, so the surrounding prose must make the point.

## Images and media

- Images used by one entry go in its `assets/` folder and are imported (or set as `cover`). They ship as hashed static assets with immutable caching.
- Site-wide files (favicon, fonts) stay in `public/`. Video and large media go to R2 at `https://files.nandan.fyi` (`helpers files put <file> [key]`).
- Screenshots are JPEG; other images WebP or AVIF at 2× their display size. Capture a live page into an entry with `pnpm screenshot <slug> <url> <name>` (light and dark; keep one if the site has a single theme) and show it in a cover with `cover/Shot.astro`, which follows the reader's theme.

## Analytics

Declare events in markup with `clickEvent()` / `pageEvent()` from `src/lib/analyticsEvents.ts` (typed). `src/lib/analytics.ts` also records page views, outbound links, `email_copied` and `article_finished`. Don't call PostHog directly.

## Quirks that break theming (read before changing styles)

Each of these has bitten, or would bite, this setup. Versions: Astro 7, Tailwind CSS 4, Shiki through Astro.

- **Tokens use `@theme static`, never `@theme inline`.** Plain `@theme` makes utilities reference the variable (`color: var(--color-ink)`), which is what lets the dark block in `tokens.css` swap values. `inline` bakes the light value into every utility and dark mode silently stops working. `static` keeps every token in the CSS even when no utility uses it; since Tailwind 4.0.5, unused theme variables are dropped otherwise, which breaks `var(--token)` in inline styles, Preact islands and scoped `<style>` blocks.
- **Dark mode is `prefers-color-scheme` only.** Tokens switch in a media query and Tailwind's `dark:` variant follows the same media query. Adding a manual theme toggle means redefining the tokens under a `[data-theme="dark"]` selector and declaring `@custom-variant dark` to match. Do both, or half the site ignores the toggle.
- **Don't hardcode colors in components.** `bg-white`, `text-zinc-500` and hex values look right in one theme only. The one exception is the OG image template (`src/pages/og/[...route].ts`): Takumi can't read CSS variables, so it repeats the light hex values; keep those in sync with `tokens.css` by hand.
- **Shiki renders inline colors.** Code blocks get the light color inline plus a `--shiki-dark` variable per token (`defaultColor: "light"` in `astro.config.mjs`). The dark swap is a CSS rule with `!important` (`src/styles/prose.css`). Cover drawings don't use Shiki: its theme colors fail contrast in dark mode and its `<pre>` takes focus; color code there with the `t-*` roles, because inline styles otherwise win. The `<Code>` component does not inherit `markdown.shikiConfig`; pass `themes` and `defaultColor` to it explicitly.
- **Astro `<style>` is scoped.** It only reaches elements written in that component's own template. To style markup rendered by a child component (`<Code>`, `<Content />`, a slot), use `:global(...)` inside the selector, as `Cover.astro` does.
- **Tailwind only sees whole class names.** Classes are found by scanning source files, so build them from complete strings (`class:list={[wide && "lg:p-10"]}`), never by concatenating fragments (`"lg:p-" + size`). MDX and `.tsx` files under `src/` are scanned automatically.
- **Navigation motion is the view transition.** Every same-origin navigation runs one: the old page fades out (160ms), the new one rises 12px into place (320ms), and back/forward traversal settles it down from above instead (type `back`, set on `pagereveal` in `Head.astro`). The header is its own group (`site-header`) so it holds still; named elements travel on top, and named elements with no partner leave and arrive with the page (`:only-child`). Pages reached this way get `data-arrived` on `<html>`, which switches off `.rise` so nothing animates twice. In-page motion (cover loops, results bars, post widgets, the home docking) stays CSS: it is continuous or scroll-linked, and a document view transition would freeze the page and cancel a navigation's transition.
- **View transition names must be unique per page, and lists never carry them statically.** A duplicate `view-transition-name` makes the browser skip the transition entirely, and an entry that appears on both pages (a featured card on home and on Work, a post in a list and in Keep reading) would fly between its two spots. So only detail pages name themselves statically: the project h1 `project-<id>`, its hero cover `cover-<id>` (class `cover`, cropped between aspect ratios) and the post h1 `post-<id>`. Cards, rows, Keep reading and Next project mark the same elements with `data-vt="…"`, and the inline script in `Head.astro` names only the entry being opened (`pageswap`, from `event.activation`) or the one just left (`pagereveal`, from `navigation.activation` or `sessionStorage`), only while it is on screen, and clears it when the transition finishes. A render-blocking `<link rel="expect" href="#page-end">` makes the first frame wait for the whole document so those elements exist. Both pages need the `@view-transition` rule, which `global.css` provides for every page. Don't add Astro's `<ClientRouter />`: it replaces native navigation, breaks the per-page analytics and needs `astro:page-load` listeners everywhere.
- **Morphing titles hug their text.** Every element that morphs is a single box exactly as wide as its text (`w-fit`, or a flex item, or `inline-block`): a full-width block on one side stretches the other side's snapshot into a blur, and an inline element that wraps across lines can't be named at all, so the morph silently disappears.
- **Moving groups paint above the header group.** The header is its own group (`site-header`) with a translucent blurred background; `global.css` puts every other named group at `z-index: 1` so items flying into the header stay visible.
- **Test transitions with real pointer events.** Playwright's `locator.click()` scrolls the target into view first, which resets the docked home page to the top; click at the element's box with `page.mouse.click`.
- **Scripts run once per page load.** Without a client router, a bundled `<script>` in an `.astro` file runs on every full page load; no `astro:page-load` listener is needed. `is:inline` scripts are not bundled or deduplicated, so they repeat per component instance.
- **Islands render twice.** A `client:visible` island shows its server HTML until it hydrates when scrolled into view. If the server render starts invisible or at zero (fades, count-ups), readers without JavaScript and crawlers see that state. Reserve the island's size so hydration doesn't shift layout.
- **Fonts.** The `<link rel="preload">` URLs in `Head.astro` must match the `@font-face` URLs in `global.css` exactly, with `crossorigin`, or the browser downloads each font twice.
- **Container units need a container.** Cover drawings size text in `em` off a `cqw` font size set on `.cover-stage`; `cqw` resolves against the nearest `container-type` ancestor (`.cover`). Moved outside that frame, a drawing falls back to the viewport and blows up.
- **Images are not transformed.** The Cloudflare adapter uses the passthrough image service, so `<Image>` and `cover` images ship as captured. Export them at the size they display (2× for retina) yourself.
- **Keep `animation-timeline` in its own rule.** The CSS minifier folds `animation-timeline` written next to the `animation` shorthand into the shorthand (`animation: linear both name --timeline`), which is invalid, so the browser drops the whole declaration and the scroll-driven effect silently never runs. Put the timeline and range in a separate rule with a different selector (see `Header.astro`), and check the built CSS.
- **Prefetch.** Every same-site link prefetches on hover (`prefetch` in `astro.config.mjs`). Add `data-astro-prefetch="false"` to links that shouldn't, such as anything that changes state or redirects to a tracked download.
## Checks

`pnpm check` (types and frontmatter), `pnpm build`, `pnpm test:e2e` (analytics, navigation and WCAG 2.2 AA with axe on every page type, in desktop, phone and landscape viewports).