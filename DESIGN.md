# Design system

How pages on this site are built and styled. Read this before adding an entry, an explanation component or a token.

## Content entries

Every project and blog post is a folder, and everything that only it uses lives inside it:

```
src/content/project/<slug>/        src/content/blog/<slug>/
  index.mdx      the text and frontmatter (required)
  components/    explanation components used only by this entry (optional)
  assets/        images used only by this entry (optional)
```

- The folder name is the URL: `src/content/blog/browser/` is `/blog/browser`. Renaming a folder changes a public URL.
- `pnpm new project <slug>` or `pnpm new blog <slug>` creates a folder with valid frontmatter. Projects start unpublished and posts start as drafts.
- An entry imports only from its own folder (`./components/...`, `./assets/...`) and from the shared layer (`@/components`, `@/lib`, `@/styles`). It never imports from another entry. When a second entry needs a component, move it to `src/components/` instead of reaching across.
- Each entry renders inside the shared article layout (`src/layouts/ProjectPost.astro`, `src/layouts/BlogPost.astro`). The layout is the template; what makes a page unique goes in its own components.

## Tokens

`src/styles/tokens.css` is the one source for site-wide color, type, radius and motion values. Tailwind turns each token into utilities, and every component can read them as CSS variables:

| Token | Utility | Variable |
|---|---|---|
| `--color-page`, `--color-ink`, `--color-line`, `--color-focus` | `bg-page`, `text-ink`, `border-line`, `outline-focus` | `var(--color-ink)` |
| `--font-sans`, `--font-display` | `font-sans`, `font-display` | `var(--font-display)` |
| `--radius-sm` … `--radius-xl` | `rounded-sm` … `rounded-xl` | `var(--radius-xl)` |
| `--ease-soft`, `--duration-page` | `ease-soft` | `var(--duration-page)` |

- Use a token wherever one fits. A literal color or duration in a component is a value the redesign can't reach.
- Need a new value in more than one place? Add a token here and use it; don't copy the literal.
- One-off values that only make sense inside one diagram (a brand color, say) can stay local to that component.

The tokens currently reproduce the look from before the redesign. The designer's palette, type scale and motion replace them in this file.

## Explanation components

Diagrams, interactive demos and animated stats that explain an entry.

- **Astro first.** Write an `.astro` component when it doesn't need to react to input after load; it ships no JavaScript. Use a Preact island (`.tsx`, React-style APIs through `preact/compat`) only for real interactivity, and hydrate it with `client:visible` so it loads when scrolled to.
- **Motion:** animate `transform` and `opacity`. Honor `prefers-reduced-motion`: show the final state with no movement, both in CSS (`motion-safe:` / `motion-reduce:`) and in any JS animation loop.
- **No layout shift:** reserve the component's size before it hydrates (fixed height or `aspect-ratio`).
- **Accessible:** usable by keyboard, a visible focus outline, a text alternative for anything conveyed only visually (`aria-label` or a caption), and contrast of at least 4.5:1 for text.
- **Readable without the component.** The `.md` twins and `/llms.txt` drop components, so the prose around a component must carry its point; the component illustrates it.
- **Analytics:** add `data-analytics-event` through `clickEvent()` from `src/lib/analyticsEvents.ts` when an interaction is worth counting. Don't call PostHog directly.

## Images and media

- An image used by one entry goes in its `assets/` folder and is imported (`import shot from "../assets/shot.webp"`, then `shot.src`, `shot.width`, `shot.height`; or `![alt](./assets/shot.webp)` in MDX). The build gives it a hashed name and immutable caching, and it ships with the Worker's static assets, which are free and unmetered.
- Files shared by the whole site (favicon, default share image, fonts) stay in `public/`.
- Video and other large media go to R2 at `https://files.nandan.fyi` (`helpers files put <file> [key]`), not into the repo.
- Export images as WebP or AVIF at the largest size they display at (2× for retina). The site doesn't transform images at build time; at this volume it would only slow builds.

## Checks

`pnpm check` for types, `pnpm build` for the site, `pnpm test:e2e` for navigation, transitions and accessibility.