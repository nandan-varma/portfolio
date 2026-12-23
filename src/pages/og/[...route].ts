import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { APIRoute, GetStaticPaths } from "astro";
import { getCollection } from "astro:content";
import { render } from "takumi-js";

// Open Graph cards, rendered once at build time with Takumi and served as static files.
// Paths are unchanged from the previous generator: /og/index.png, /og/blog/<id>.png,
// /og/project/<id>.png, and one per section page.

type Card = {
	title: string;
	description: string;
	kind: "page" | "blog" | "project";
};

const SECTION_PAGES: Record<string, Card> = {
	index: { title: "I learn how things work by building them.", description: "Software engineer in Seattle: a git host with no disk, a compiled language, a hobby OS.", kind: "page" },
	contact: { title: "Let's talk.", description: "Roles, collaborations, or a question about something I built.", kind: "page" },
	projects: { title: "Work", description: "A code forge, a job data platform, a Swift AI SDK, a compiled language, a hobby OS and more.", kind: "page" },
	"open-source": { title: "Open source", description: "Pull requests merged into Apple's Swift OpenAPI tools and isomorphic-git.", kind: "page" },
	blog: { title: "Writing", description: "Long-form notes on things I built: what I tried, what broke, what I'd do again.", kind: "page" },
};

export const getStaticPaths = (async () => {
	const [blog, projects] = await Promise.all([getCollection("blog"), getCollection("project")]);
	const cards: Record<string, Card> = {
		...SECTION_PAGES,
		...Object.fromEntries(blog.map(({ id, data }) => [`blog/${id}`, { title: data.title, description: data.description, kind: "blog" as const }])),
		...Object.fromEntries(projects.map(({ id, data }) => [`project/${id}`, { title: data.title, description: data.description, kind: "project" as const }])),
	};
	return Object.entries(cards).map(([path, card]) => ({ params: { route: `${path}.png` }, props: card }));
}) satisfies GetStaticPaths;

// Prerendering runs from the project root; the bundled module URL is not stable.
const fromPublic = (file: string) => readFile(join(process.cwd(), "public", file));

// Loaded once per build and shared by every card.
const assets = Promise.all([fromPublic("fonts/geist.woff2"), fromPublic("fonts/geist-mono.woff2")]).then(
	([geist, geistMono]) => ({
		fonts: [
			{ name: "Geist", data: geist },
			{ name: "Geist Mono", data: geistMono },
		],
	}),
);

const escape = (text: string) =>
	text.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char] ?? char);

const LABELS: Record<Card["kind"], string> = { page: "nandan.fyi", blog: "Writing", project: "Work" };

// Light theme tokens from src/styles/tokens.css: bg, ink, muted, line and accent.
const cardHtml = ({ title, description, kind }: Card) => `
<div style="display:flex;flex-direction:column;justify-content:space-between;width:100%;height:100%;padding:76px 84px;background-color:#fbfaf9;color:#171613;font-family:Geist">
	<div style="display:flex;align-items:center;justify-content:space-between">
		<div style="display:flex;align-items:center;gap:20px">
			<div style="display:flex;align-items:center;justify-content:center;width:60px;height:60px;border-radius:30px;background-color:#171613;color:#fbfaf9;font-family:'Geist Mono';font-size:22px;font-weight:600">NV</div>
			<div style="display:flex;font-size:30px;font-weight:500;letter-spacing:-0.01em">Nandan Varma</div>
		</div>
		<div style="display:flex;font-family:'Geist Mono';font-size:26px;color:#605d59">${LABELS[kind]}</div>
	</div>
	<div style="display:flex;flex-direction:column;gap:28px">
		<div style="display:block;font-size:84px;font-weight:600;line-height:1.02;letter-spacing:-0.035em;line-clamp:2;text-overflow:ellipsis">${escape(title)}</div>
		<div style="display:block;font-size:34px;line-height:1.4;color:#605d59;line-clamp:2;text-overflow:ellipsis">${escape(description)}</div>
	</div>
	<div style="display:flex;align-items:center;justify-content:space-between;padding-top:28px;border-top:2px solid #e4e3e0;font-family:'Geist Mono';font-size:24px;color:#605d59">
		<span>www.nandan.fyi</span>
		<div style="display:flex;width:56px;height:6px;border-radius:3px;background-color:#df500c"></div>
	</div>
</div>`;

export const GET: APIRoute = async ({ props }) => {
	const { fonts } = await assets;
	const png = await render(cardHtml(props as Card), { width: 1200, height: 630, format: "png", fonts });
	return new Response(png, { headers: { "Content-Type": "image/png" } });
};
