// A project's cover is the Cover.astro in its own components/ folder: a small drawing of how the
// project works, built from tokens so it follows light and dark. Found by path, so an entry never
// has to register it. See DESIGN.md.
import type { AstroComponentFactory } from "astro/runtime/server/index.js";

const covers = import.meta.glob<AstroComponentFactory>("/src/content/project/*/components/Cover.astro", {
  eager: true,
  import: "default",
});

export function coverFor(projectId: string): AstroComponentFactory | undefined {
  return covers[`/src/content/project/${projectId}/components/Cover.astro`];
}
