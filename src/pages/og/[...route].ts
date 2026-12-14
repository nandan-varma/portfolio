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
	index: { title: "Nandan Varma", description: "A Software Developer passionate about building amazing things", kind: "page" },
	contact: { title: "Contact - Nandan Varma", description: "Get in touch with me", kind: "page" },
	projects: { title: "Projects - Nandan Varma", description: "Explore my projects", kind: "page" },
	"open-source": { title: "Open Source - Nandan Varma", description: "Merged upstream pull requests", kind: "page" },
	blog: { title: "Blog - Nandan Varma", description: "Read my blog posts", kind: "page" },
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
const assets = Promise.all([fromPublic("fonts/bitter.woff2"), fromPublic("fonts/source-sans-3.woff2"), fromPublic("favicon.png")]).then(
	([bitter, sourceSans, logo]) => ({
		fonts: [
			{ name: "Bitter", data: bitter },
			{ name: "Source Sans 3", data: sourceSans },
		],
		logo: `data:image/png;base64,${logo.toString("base64")}`,
	}),
);

const escape = (text: string) =>
	text.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char] ?? char);

const LABELS: Record<Card["kind"], string> = { page: "nandan.fyi", blog: "Blog", project: "Project" };

// Site palette (src/styles/shared.css): white to --gray-light background, --accent highlight.
const cardHtml = ({ title, description, kind }: Card, logo: string) => `
<div style="display:flex;flex-direction:column;justify-content:space-between;width:100%;height:100%;padding:72px 80px;background-image:linear-gradient(160deg,#ffffff 0%,#f2f4f8 55%,#e5e9f0 100%);color:#0f1219;font-family:'Source Sans 3'">
	<div style="display:flex;align-items:center;justify-content:space-between">
		<img src="${logo}" width="72" height="72" style="border-radius:16px" />
		<div style="display:flex;font-size:28px;font-weight:600;color:#2337ff;letter-spacing:0.04em;text-transform:uppercase">${LABELS[kind]}</div>
	</div>
	<div style="display:flex;flex-direction:column;gap:24px">
		<div style="display:flex;width:96px;height:8px;border-radius:4px;background-color:#2337ff"></div>
		<div style="display:block;font-family:Bitter;font-size:76px;font-weight:700;line-height:1.1;line-clamp:2;text-overflow:ellipsis">${escape(title)}</div>
		<div style="display:block;font-size:38px;line-height:1.35;color:#3c4a6b;line-clamp:2;text-overflow:ellipsis">${escape(description)}</div>
	</div>
	<div style="display:flex;justify-content:space-between;font-size:28px;color:#60739f">
		<span>Nandan Varma</span>
		<span>www.nandan.fyi</span>
	</div>
</div>`;

export const GET: APIRoute = async ({ props }) => {
	const { fonts, logo } = await assets;
	const png = await render(cardHtml(props as Card, logo), { width: 1200, height: 630, format: "png", fonts });
	return new Response(png, { headers: { "Content-Type": "image/png" } });
};
