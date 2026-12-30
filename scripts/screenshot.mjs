#!/usr/bin/env node
// Capture a live page into a project's assets, in light and dark, for use in its cover or page:
//   pnpm screenshot <slug> <url> <name> [--wait <ms>] [--press <key>] [--width <px>] [--height <px>]
// Writes src/content/project/<slug>/assets/<name>-light.jpg and <name>-dark.jpg. If the site has no
// dark theme, both files look the same; keep one and delete the other. See DESIGN.md (Covers).
import { mkdirSync, existsSync } from "node:fs";
import { chromium } from "@playwright/test";

const args = process.argv.slice(2);
const flags = new Set(["--wait", "--press", "--width", "--height"]);
const option = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
const [slug, url, name] = args.filter((arg, i) => !arg.startsWith("--") && !flags.has(args[i - 1]));
const wait = Number(option("--wait") ?? 1500);
const width = Number(option("--width") ?? 1280);
const height = Number(option("--height") ?? 800);
// A key to press after load, e.g. a playground's run shortcut ("Meta+Enter").
const press = option("--press");

if (!slug || !/^https?:\/\//.test(url ?? "") || !/^[a-z0-9-]+$/.test(name ?? "")) {
	console.error("Usage: pnpm screenshot <slug> <url> <name> [--wait <ms>] [--press <key>] [--width <px>] [--height <px>]");
	process.exit(1);
}
const dir = new URL(`../src/content/project/${slug}/`, import.meta.url);
if (!existsSync(dir)) {
	console.error(`src/content/project/${slug}/ doesn't exist`);
	process.exit(1);
}
mkdirSync(new URL("assets/", dir), { recursive: true });

const browser = await chromium.launch();
for (const colorScheme of ["light", "dark"]) {
	const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1.5, colorScheme, reducedMotion: "reduce" });
	await page.goto(url, { waitUntil: "networkidle" });
	if (press) await page.keyboard.press(press);
	await page.waitForTimeout(wait);
	const file = `assets/${name}-${colorScheme}.jpg`;
	await page.screenshot({ path: new URL(file, dir).pathname, type: "jpeg", quality: 80 });
	await page.close();
	console.log(`Saved src/content/project/${slug}/${file}`);
}
await browser.close();
