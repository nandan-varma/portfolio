import type { CollectionEntry } from "astro:content";
import { SITE_DESCRIPTION, SITE_TITLE } from "@/consts";

// schema.org JSON-LD for search engines and LLM crawlers. Every page carries the
// Person and WebSite nodes; posts and projects add their own node and breadcrumbs,
// linked by @id so the graph stays one entity.

const SITE = "https://www.nandan.fyi";
const PERSON_ID = `${SITE}/#person`;
const WEBSITE_ID = `${SITE}/#website`;

export type JsonLd = Record<string, unknown>;

const person: JsonLd = {
	"@type": "Person",
	"@id": PERSON_ID,
	name: "Nandan Varma",
	url: SITE,
	image: "https://github.com/nandan-varma.png",
	jobTitle: "Software Engineer",
	email: "mailto:contact@nandan.fyi",
	sameAs: ["https://github.com/nandan-varma", "https://www.linkedin.com/in/nandanvarma/"],
};

const website: JsonLd = {
	"@type": "WebSite",
	"@id": WEBSITE_ID,
	url: SITE,
	name: SITE_TITLE,
	description: SITE_DESCRIPTION,
	inLanguage: "en",
	publisher: { "@id": PERSON_ID },
};

const absolute = (path: string) => new URL(path, SITE).href;

const isoDate = (date: string | Date | undefined) => {
	if (!date) return undefined;
	const parsed = new Date(date);
	return Number.isNaN(parsed.getTime()) ? undefined : parsed.toISOString();
};

const breadcrumbs = (trail: [name: string, path: string][]): JsonLd => ({
	"@type": "BreadcrumbList",
	itemListElement: trail.map(([name, path], index) => ({
		"@type": "ListItem",
		position: index + 1,
		name,
		item: absolute(path),
	})),
});

export const blogPostingGraph = (post: CollectionEntry<"blog">): JsonLd[] => {
	const url = absolute(`/blog/${post.id}`);
	return [
		{
			"@type": "BlogPosting",
			"@id": `${url}#article`,
			headline: post.data.title,
			description: post.data.description,
			url,
			mainEntityOfPage: url,
			image: absolute(`/og/blog/${post.id}.png`),
			datePublished: isoDate(post.data.date),
			dateModified: isoDate(post.data.updatedDate ?? post.data.date),
			author: { "@id": PERSON_ID },
			publisher: { "@id": PERSON_ID },
			isPartOf: { "@id": WEBSITE_ID },
			inLanguage: "en",
		},
		breadcrumbs([
			["Home", "/"],
			["Blog", "/blog"],
			[post.data.title, `/blog/${post.id}`],
		]),
	];
};

export const projectGraph = (project: CollectionEntry<"project">): JsonLd[] => {
	const pageUrl = absolute(`/projects/${project.id}`);
	return [
		{
			"@type": "SoftwareSourceCode",
			"@id": `${pageUrl}#project`,
			name: project.data.title,
			description: project.data.description,
			// The creative work lives at the live URL when there is one; the portfolio page is its main entity.
			url: project.data.url ?? pageUrl,
			mainEntityOfPage: pageUrl,
			image: absolute(`/og/project/${project.id}.png`),
			...(project.data.repository && { codeRepository: `https://github.com/${project.data.repository}` }),
			dateCreated: isoDate(project.data.date),
			...(project.data.updatedDate && { dateModified: isoDate(project.data.updatedDate) }),
			author: { "@id": PERSON_ID },
			isPartOf: { "@id": WEBSITE_ID },
		},
		breadcrumbs([
			["Home", "/"],
			["Projects", "/projects"],
			[project.data.title, `/projects/${project.id}`],
		]),
	];
};

/** The full document for one page: shared nodes plus the page's own. */
export const jsonLdDocument = (nodes: JsonLd[] = []) =>
	JSON.stringify({ "@context": "https://schema.org", "@graph": [person, website, ...nodes] }).replace(/</g, "\\u003c");
