// @ts-check
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import preact from "@astrojs/preact";
import tailwindcss from "@tailwindcss/vite";
import cloudflare from "@astrojs/cloudflare";
import posthog from "@posthog/rollup-plugin";

// Upload source maps to PostHog error tracking when a personal API key is set
// (production builds on Cloudflare). Maps are deleted after upload, never served.
const posthogSourceMaps = process.env.POSTHOG_API_KEY
  ? [posthog({ personalApiKey: process.env.POSTHOG_API_KEY, projectId: "322151", host: "https://us.i.posthog.com" })]
  : [];

// Sitemap <lastmod> from content frontmatter dates (updatedDate, else date).
const contentDirs = [
  ["project", "/projects"],
  ["blog", "/blog"],
];
const sitemapLastmod = new Map();
for (const [collection, section] of contentDirs) {
  // Each entry is a folder: src/content/<collection>/<slug>/index.mdx.
  for (const slug of readdirSync(`./src/content/${collection}`)) {
    const file = [`./src/content/${collection}/${slug}/index.mdx`, `./src/content/${collection}/${slug}/index.md`].find(existsSync);
    if (!file) continue;
    const frontmatter = readFileSync(file, "utf8").split(/^---$/m)[1] ?? "";
    /** @param {string} key */
    const field = (key) => frontmatter.match(new RegExp(`^${key}:\\s*["']?([^"'\\n]+)`, "m"))?.[1]?.trim();
    const lastmod = field("updatedDate") ?? field("date");
    if (!lastmod) continue;
    const path = `${section}/${slug}`;
    sitemapLastmod.set(path, lastmod);
  }
}
for (const [, section] of contentDirs) {
  const dates = [...sitemapLastmod].filter(([path]) => path.startsWith(`${section}/`)).map(([, date]) => Date.parse(date));
  if (dates.length) sitemapLastmod.set(section, new Date(Math.max(...dates)).toISOString().slice(0, 10));
}

// Project pages that were public once and are hidden or removed now. Resumes already sent link
// some of them, so they land on the project list instead of a 404. Temporary (302), since a
// hidden project can come back.
const RETIRED_PROJECTS = ["chess", "clubpage", "cronview", "flagbase", "font-synthesis", "lost-found", "neptune", "peek", "pipeforge", "platex", "pluto", "podcasts", "productivity", "space-buds"];
const hiddenProjects = readdirSync("./src/content/project").filter((slug) => {
  const file = `./src/content/project/${slug}/index.mdx`;
  return existsSync(file) && /^published:\s*false\s*$/m.test(readFileSync(file, "utf8").split(/^---$/m)[1] ?? "");
});
const projectRedirects = Object.fromEntries(
  [...RETIRED_PROJECTS, ...hiddenProjects].map((slug) => [`/projects/${slug}`, { status: /** @type {302} */ (302), destination: "/projects" }]),
);

// Official Meadows grammar (github.com/nandan-varma/meadows, MIT) for its code samples.
const meadows = { ...JSON.parse(readFileSync("./src/grammars/meadows.tmLanguage.json", "utf8")), name: "meadows" };

// https://astro.build/config
export default defineConfig({
  site: "https://www.nandan.fyi",
  // One URL per page: /blog/post, never /blog/post/ (canonical, sitemap and links agree).
  trailingSlash: "never",
  // No sessions: skips the KV namespace and keeps the session runtime out of the Worker.
  session: false,
  redirects: projectRedirects,
  // Pages are plain documents with cross-document view transitions; links prefetch on hover
  // so the next page is usually already cached when the click lands.
  prefetch: { prefetchAll: true, defaultStrategy: "hover" },
  markdown: {
    // Both themes are rendered; CSS swaps to the dark colors under prefers-color-scheme.
    shikiConfig: { langs: [meadows], themes: { light: "github-light-default", dark: "github-dark-default" }, defaultColor: "light" },
  },
  integrations: [
    mdx(),
    sitemap({
      filter: (page) => !page.includes("/recommend"),
      serialize: (item) => {
        const lastmod = sitemapLastmod.get(new URL(item.url).pathname);
        return lastmod ? { ...item, lastmod } : item;
      },
    }),
    // compat keeps the React-authored components and MDX widgets working on Preact.
    preact({ compat: true }),
  ],

  vite: {
    define: {
      // Production deploys only: Workers Builds on main, or `ANALYTICS=production` for local e2e.
      "import.meta.env.ANALYTICS_ENABLED": JSON.stringify(
        process.env.WORKERS_CI_BRANCH === "main" || process.env.ANALYTICS === "production",
      ),
    },
    plugins: [tailwindcss(), ...posthogSourceMaps],
  },

  adapter: cloudflare({
    // No <Image /> usage; images are served as-is, so no Images binding is provisioned.
    imageService: "passthrough",
    // OG images render with Takumi's native Node binding at build time.
    prerenderEnvironment: "node",
  }),
});
