import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { APIRoute, GetStaticPaths } from "astro";
import { getBlogPosts, getProjects } from "@/lib/markdown";
import { compare } from "@/lib/metrics";
import { FEATURED_PROJECTS } from "@/lib/projectOrder";
import { profile } from "@/lib/profile";
import { readingMinutes, shortDate, year } from "@/lib/format";
import { render } from "takumi-js";

// Open Graph cards, rendered once at build time with Takumi and served as static files:
// /og/index.png, /og/blog/<id>.png, /og/project/<id>.png, and one per section page.
// Visuals over text: a project leads with its headline result, the home card with the work.

type Result = { value: string; change?: string; label: string };
type Card =
	| { kind: "home"; featured: string[] }
	| { kind: "page"; title: string; description: string }
	| { kind: "blog"; title: string; description: string; meta: string }
	| { kind: "project"; title: string; tagline: string; meta: string; stack: string[]; result?: Result };

const SECTION_PAGES: Record<string, Card> = {
	contact: { kind: "page", title: "Let's talk.", description: "Roles, collaborations, or a question about something I built." },
	projects: { kind: "page", title: "Work", description: "A code forge, a job data platform, a Swift AI SDK, AI agents, a compiled language and a hobby OS." },
	blog: { kind: "page", title: "Writing", description: "Long-form notes on things I built: what I tried, what broke, what I'd do again." },
};

export const getStaticPaths = (async () => {
	const [blog, projects] = await Promise.all([getBlogPosts(), getProjects()]);
	const title = (id: string) => projects.find((project) => project.id === id)?.data.title;
	const cards: Record<string, Card> = {
		index: { kind: "home", featured: FEATURED_PROJECTS.map(title).filter((name): name is string => Boolean(name)) },
		...SECTION_PAGES,
		...Object.fromEntries(
			blog.map(({ id, data, body }) => [
				`blog/${id}`,
				{ kind: "blog", title: data.title, description: data.description, meta: `${shortDate(data.date)} · ${readingMinutes(body)} min read` },
			]),
		),
		...Object.fromEntries(
			projects.map(({ id, data }) => {
				const first = data.metrics?.[0];
				const result = first && (first.before ? { ...first, change: compare({ ...first, before: first.before }).change } : first);
				return [`project/${id}`, { kind: "project", title: data.title, tagline: data.tagline ?? data.description, meta: `${data.kind} · ${year(data.date)}`, stack: (data.stack ?? []).slice(0, 4), result }];
			}),
		),
	};
	return Object.entries(cards).map(([path, card]) => ({ params: { route: `${path}.png` }, props: card }));
}) satisfies GetStaticPaths;

// Prerendering runs from the project root; the bundled module URL is not stable.
const fromPublic = (file: string) => readFile(join(process.cwd(), "public", file));

// Loaded once per build and shared by every card.
const assets = Promise.all([fromPublic("fonts/allo-latin.woff2"), fromPublic("fonts/geist-mono.woff2")]).then(([allo, geistMono]) => ({
	fonts: [
		{ name: "Allo", data: allo },
		{ name: "Geist Mono", data: geistMono },
	],
}));

const escape = (text: string) =>
	text.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char] ?? char);

// Light theme tokens from src/styles/tokens.css.
const C = { bg: "#fbfaf9", ink: "#171613", muted: "#605d59", faint: "#8a8681", line: "#e4e3e0", subtle: "#f3f2f0", accent: "#df500c", accentInk: "#c2410c" };
const mono = "font-family:'Geist Mono'";

const frame = (inner: string) => `
<div style="display:flex;flex-direction:column;width:100%;height:100%;padding:72px 84px;background-color:${C.bg};color:${C.ink};font-family:Allo;background-image:radial-gradient(${C.line} 1.5px, transparent 1.5px);background-size:28px 28px">
	${inner}
</div>`;

// The brand row for every card except home, where the name is the card.
const brand = (label: string) => `
<div style="display:flex;align-items:center;justify-content:space-between">
	<div style="display:flex;align-items:center;gap:18px">
		<div style="display:flex;width:14px;height:14px;border-radius:7px;background-color:${C.accent}"></div>
		<div style="display:flex;font-size:28px;font-weight:600;letter-spacing:-0.01em">${escape(profile.name)}</div>
	</div>
	<div style="display:flex;${mono};font-size:24px;color:${C.muted}">${escape(label)}</div>
</div>`;

const chips = (items: string[], wrap = true) =>
	`<div style="display:flex;flex-wrap:${wrap ? "wrap" : "nowrap"};gap:12px;min-width:0;overflow:hidden">${items
		.map((item) => `<div style="display:flex;padding:8px 18px;border-radius:999px;flex-shrink:0;white-space:nowrap;border:2px solid ${C.line};background-color:${C.bg};${mono};font-size:22px;color:${C.muted}">${escape(item)}</div>`)
		.join("")}</div>`;

const cardHtml = (card: Card) => {
	switch (card.kind) {
		case "home":
			return frame(`
	<div style="display:flex;${mono};font-size:26px;color:${C.muted}">${escape(profile.role)} · Seattle</div>
	<div style="display:flex;margin-top:26px;font-size:132px;font-weight:600;line-height:0.98;letter-spacing:-0.045em">${escape(profile.name)}</div>
	<div style="display:flex;margin-top:30px;font-size:36px;line-height:1.35;color:${C.muted};max-width:900px">I build developer tools, AI agents and systems, and ship them.</div>
	<div style="display:flex;flex-direction:column;gap:18px;margin-top:auto">
		<div style="display:flex;${mono};font-size:20px;color:${C.faint};letter-spacing:0.08em">SELECTED WORK</div>
		${chips(card.featured)}
	</div>`);
		case "page":
			return frame(`
	${brand("nandan.fyi")}
	<div style="display:flex;flex-direction:column;gap:26px;margin-top:auto">
		<div style="display:flex;font-size:112px;font-weight:600;line-height:1;letter-spacing:-0.04em">${escape(card.title)}</div>
		<div style="display:block;font-size:36px;line-height:1.35;color:${C.muted};max-width:940px;line-clamp:2;text-overflow:ellipsis">${escape(card.description)}</div>
	</div>`);
		case "blog":
			return frame(`
	${brand("Writing")}
	<div style="display:flex;flex-direction:column;gap:24px;margin-top:auto">
		<div style="display:flex;${mono};font-size:24px;color:${C.accentInk}">${escape(card.meta)}</div>
		<div style="display:block;font-size:76px;font-weight:600;line-height:1.04;letter-spacing:-0.035em;line-clamp:3;text-overflow:ellipsis">${escape(card.title)}</div>
		<div style="display:block;font-size:32px;line-height:1.35;color:${C.muted};line-clamp:2;text-overflow:ellipsis">${escape(card.description)}</div>
	</div>`);
		case "project": {
			const result = card.result
				? `<div style="display:flex;flex-direction:column;align-items:flex-end;gap:6px;flex-shrink:0">
			<div style="display:flex;align-items:baseline;gap:16px;white-space:nowrap">
				<div style="display:flex;font-size:96px;font-weight:600;line-height:1;letter-spacing:-0.04em">${escape(card.result.value)}</div>
				${card.result.change ? `<div style="display:flex;font-size:32px;font-weight:600;color:${C.accentInk}">${escape(card.result.change)}</div>` : ""}
			</div>
			<div style="display:flex;${mono};font-size:22px;color:${C.muted};white-space:nowrap">${escape(card.result.label)}</div>
		</div>`
				: "";
			return frame(`
	${brand("Work")}
	<div style="display:flex;flex-direction:column;gap:20px;margin-top:auto">
		<div style="display:flex;${mono};font-size:24px;color:${C.muted}">${escape(card.meta)}</div>
		<div style="display:flex;font-size:112px;font-weight:600;line-height:1;letter-spacing:-0.045em">${escape(card.title)}</div>
		<div style="display:block;font-size:36px;line-height:1.3;color:${C.muted};line-clamp:1;text-overflow:ellipsis">${escape(card.tagline)}</div>
	</div>
	<div style="display:flex;align-items:flex-end;justify-content:space-between;gap:32px;margin-top:40px;padding-top:32px;border-top:2px solid ${C.line}">
		${chips(card.result ? card.stack.slice(0, 2) : card.stack, false)}
		${result}
	</div>`);
		}
	}
};

export const GET: APIRoute = async ({ props }) => {
	const { fonts } = await assets;
	const png = await render(cardHtml(props as Card), { width: 1200, height: 630, format: "png", fonts });
	return new Response(png, { headers: { "Content-Type": "image/png" } });
};
