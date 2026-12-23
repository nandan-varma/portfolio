#!/usr/bin/env node
// Scaffold a content entry folder: `pnpm new project <slug>` or `pnpm new blog <slug>`.
// See DESIGN.md for what goes in the folder.
import { existsSync, mkdirSync, writeFileSync } from "node:fs";

const [type, slug] = process.argv.slice(2);
if (!["project", "blog"].includes(type) || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug ?? "")) {
	console.error("Usage: pnpm new <project|blog> <slug>   (slug: lowercase letters, digits and dashes)");
	process.exit(1);
}

const dir = new URL(`../src/content/${type}/${slug}/`, import.meta.url);
if (existsSync(dir)) {
	console.error(`src/content/${type}/${slug}/ already exists`);
	process.exit(1);
}

const today = new Date().toLocaleDateString("en-CA"); // local YYYY-MM-DD
const frontmatter =
	type === "project"
		? `title: ${slug}\ndescription: TODO\ndate: "${today}"\npublished: false`
		: `title: ${slug}\ndescription: TODO\ndate: "${today}"\ndraft: true`;

mkdirSync(dir, { recursive: true });
writeFileSync(new URL("index.mdx", dir), `---\n${frontmatter}\n---\n\nTODO\n`);
console.log(`Created src/content/${type}/${slug}/index.mdx`);