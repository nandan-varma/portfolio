import type { APIRoute } from "astro";
import { markdownResponse } from "@/lib/markdown";
import { sections } from "@/lib/recommend";
import { SITE_TITLE } from "@/consts";

// Unlisted like /recommend: not in llms.txt, the sitemap, or Accept negotiation. Only fetched by explicit URL.
export const GET: APIRoute = () => {
	const body = sections
		.map((section) => {
			const fields = section.fields
				.map((field) => {
					const value = (field.copyValue ?? field.value).replace(/\n/g, "\n  ");
					const note = field.note ? `\n  - Note: ${field.note}` : "";
					return `- ${field.label}: ${value}${note}`;
				})
				.join("\n");
			return `## ${section.title}\n\n${fields}${section.note ? `\n\n> ${section.note}` : ""}`;
		})
		.join("\n\n");
	return markdownResponse(
		`# Recommendation Info | ${SITE_TITLE}\n\n> Reference sheet for application forms for Nandan Varma Pericharla.\n\n${body}\n`,
	);
};
