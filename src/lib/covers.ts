// An entry's cover is the Cover.astro in its own components/ folder: a small drawing of how the
// project works (or what the post is about), built from tokens so it follows light and dark. Found
// by path, so an entry never has to register it. See DESIGN.md.
import type { AstroComponentFactory } from "astro/runtime/server/index.js";

type Entry = { collection: "project" | "blog"; id: string };

const covers = import.meta.glob<AstroComponentFactory>("/src/content/{project,blog}/*/components/Cover.astro", {
  eager: true,
  import: "default",
});

export const coverFor = ({ collection, id }: Entry): AstroComponentFactory | undefined =>
  covers[`/src/content/${collection}/${id}/components/Cover.astro`];

// The view-transition name of an entry's cover; a post's is prefixed so it can't collide with a
// project of the same slug (pushstack is both).
export const coverName = ({ collection, id }: Entry) => (collection === "project" ? `cover-${id}` : `cover-post-${id}`);
