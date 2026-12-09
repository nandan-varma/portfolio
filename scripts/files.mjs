#!/usr/bin/env node
// Upload and delete public files (screenshots, videos, resume PDFs) in the
// `portfolio-files` R2 bucket, served at https://files.nandan.fyi.
//
//   pnpm files put <file> [<key>]   upload; prints the public URL
//   pnpm files rm <key> [<key>...]  delete
//
// Without a key, files go to media/<content-hash>-<name>: the URL changes whenever the
// bytes change, so they are cached for a year. Resumes keep stable keys (resume/*.pdf,
// linked from /resume, /resume/apple and /cv) and are cached for 5 minutes so a
// replacement shows up quickly.
//
// Uses Wrangler's login (`pnpm exec wrangler login`).
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { basename, extname } from "node:path";

const BUCKET = "portfolio-files";
const ORIGIN = "https://files.nandan.fyi";

const TYPES = {
	".pdf": "application/pdf",
	".png": "image/png",
	".jpg": "image/jpeg",
	".jpeg": "image/jpeg",
	".webp": "image/webp",
	".avif": "image/avif",
	".gif": "image/gif",
	".svg": "image/svg+xml",
	".mp4": "video/mp4",
	".mov": "video/quicktime",
	".webm": "video/webm",
};

const wrangler = (...args) => execFileSync("pnpm", ["exec", "wrangler", "r2", "object", ...args, "--remote"], { stdio: ["ignore", "ignore", "inherit"] });

const slug = (name) => name.toLowerCase().replace(/[^a-z0-9.]+/g, "-").replace(/^-+|-+$/g, "");

function put(file, key) {
	const bytes = readFileSync(file);
	const type = TYPES[extname(file).toLowerCase()];
	if (!type) throw new Error(`Unknown file type for ${file}; add its extension to TYPES in scripts/files.mjs`);
	const hash = createHash("sha256").update(bytes).digest("hex").slice(0, 12);
	const target = key ?? `media/${hash}-${slug(basename(file))}`;
	const cache = target.startsWith("resume/") ? "public, max-age=300" : "public, max-age=31536000, immutable";
	wrangler("put", `${BUCKET}/${target}`, "--file", file, "--content-type", type, "--cache-control", cache);
	console.log(`${ORIGIN}/${target}`);
}

function rm(keys) {
	for (const key of keys) {
		wrangler("delete", `${BUCKET}/${key}`);
		console.log(`deleted ${key}`);
	}
}

const [command, ...args] = process.argv.slice(2);
if (command === "put" && args.length >= 1 && args.length <= 2) put(args[0], args[1]);
else if (command === "rm" && args.length > 0) rm(args);
else {
	console.error("Usage: pnpm files put <file> [<key>] | pnpm files rm <key> [<key>...]");
	process.exit(1);
}
