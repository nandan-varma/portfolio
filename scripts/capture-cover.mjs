#!/usr/bin/env node
// Capture a project's live site as its cover image:
//   pnpm cover <slug> <url> [--dark] [--wait <ms>] [--press <key>]
// Writes src/content/project/<slug>/assets/cover.jpg (1280x800 viewport, desktop layout).
// Then set `cover: ./assets/cover.jpg` in the project's frontmatter. See DESIGN.md.
import { mkdirSync, existsSync } from "node:fs";
import { chromium } from "@playwright/test";

const args = process.argv.slice(2);
const option = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
const [slug, url] = args.filter((arg, i) => !arg.startsWith("--") && !["--wait", "--press"].includes(args[i - 1]));
const dark = args.includes("--dark");
const wait = Number(option("--wait") ?? 1500);
// A key to press after load, e.g. a playground's run shortcut ("Meta+Enter").
const press = option("--press");

if (!slug || !/^https?:\/\//.test(url ?? "")) {
	console.error("Usage: pnpm cover <slug> <url> [--dark] [--wait <ms>] [--press <key>]");
	process.exit(1);
}
const dir = new URL(`../src/content/project/${slug}/`, import.meta.url);
if (!existsSync(dir)) {
	console.error(`src/content/project/${slug}/ doesn't exist`);
	process.exit(1);
}
mkdirSync(new URL("assets/", dir), { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, colorScheme: dark ? "dark" : "light", reducedMotion: "reduce" });
await page.goto(url, { waitUntil: "networkidle" });
if (press) await page.keyboard.press(press);
await page.waitForTimeout(wait);
const path = new URL("assets/cover.jpg", dir).pathname;
await page.screenshot({ path, type: "jpeg", quality: 82 });
await browser.close();
console.log(`Saved src/content/project/${slug}/assets/cover.jpg`);