import type { APIRoute } from "astro";
import { SITE_TITLE } from "@/consts";
import resume from "@/content/resume.md?raw";
import { absolute, entryToMarkdown, getBlogPosts, getProjects, markdownHeaders } from "@/lib/markdown";
import { openSourceMarkdown } from "@/lib/openSource";

/** Nest a document's headings two levels down, leaving fenced code (shell comments) alone. */
const demote = (markdown: string) => {
	let inFence = false;
	return markdown
		.split("\n")
		.map((line) => {
			if (/^\s*(```|~~~)/.test(line)) inFence = !inFence;
			return !inFence && /^#{1,4}\s/.test(line) ? `##${line}` : line;
		})
		.join("\n");
};

// Companion to /llms.txt: the whole site as one markdown document, for agents that want
// everything in a single fetch instead of following links.
export const GET: APIRoute = async () => {
	const [projects, posts] = await Promise.all([getProjects(), getBlogPosts()]);
	const body = [
		`# ${SITE_TITLE}: full site content\n\n> Every project and post on ${absolute("/")} in one file. Index: ${absolute("/llms.txt")}`,
		`## Resume\n\n${demote(resume.replace("<!-- featured-projects -->", "").trim())}`,
		"## Projects",
		...projects.map((project) => demote(entryToMarkdown(project, "projects"))),
		"## Open Source",
		demote(openSourceMarkdown().replace(/^# Open Source\n\n/, "")),
		"## Blog",
		...posts.map((post) => demote(entryToMarkdown(post, "blog"))),
	].join("\n\n");
	return new Response(`${body.trim()}\n`, { headers: { ...markdownHeaders, "Content-Type": "text/plain; charset=utf-8" } });
};
