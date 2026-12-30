// Date and length formatting shared by lists and article headers. Dates are YYYY-MM-DD strings.

const at = (date: string) => new Date(`${date}T12:00:00Z`);

export const isoDate = (date: string) => at(date).toISOString();

export const year = (date: string) => at(date).getUTCFullYear();

export const longDate = (date: string) =>
	at(date).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });

export const shortDate = (date: string) =>
	at(date).toLocaleDateString("en-US", { year: "numeric", month: "short", timeZone: "UTC" });

/** Minutes to read prose, ignoring imports, component tags and code fences. */
export function readingMinutes(body = "") {
	const text = body
		.replace(/```[\s\S]*?```/g, " ")
		.replace(/^(import|export)\s.*$/gm, " ")
		.replace(/<[^>]+>/g, " ");
	const words = text.split(/\s+/).filter(Boolean).length;
	return Math.max(1, Math.round(words / 230));
}