import { handle } from "@astrojs/cloudflare/handler";

// Pages, markdown twins, OG images and fonts are static files served by Workers Static
// Assets without running this Worker. `Accept: text/markdown` negotiation is a zone URL
// Rewrite Rule (scripts/cloudflare-zone.mjs), so it costs no invocations either. Only
// the paths in `assets.run_worker_first` (wrangler.jsonc) reach this code: the PostHog
// proxy and the on-demand resume redirects.

const POSTHOG_ASSETS = "https://us-assets.i.posthog.com";
const POSTHOG_INGEST = "https://us.i.posthog.com";

// Same-origin PostHog proxy so analytics isn't dropped by blockers.
async function proxyPostHog(request: Request, url: URL): Promise<Response> {
	const rest = url.pathname.slice("/t".length);
	const origin = rest.startsWith("/static/") || rest.startsWith("/array/") ? POSTHOG_ASSETS : POSTHOG_INGEST;
	const headers = new Headers(request.headers);
	headers.delete("cookie");
	headers.delete("host");
	const ip = request.headers.get("cf-connecting-ip");
	if (ip) headers.set("x-forwarded-for", ip);
	return fetch(`${origin}${rest}${url.search}`, {
		method: request.method,
		headers,
		body: request.method === "GET" || request.method === "HEAD" ? undefined : request.body,
		redirect: "manual",
	});
}

export default {
	async fetch(request, env, ctx) {
		const url = new URL(request.url);
		if (url.pathname.startsWith("/t/")) return proxyPostHog(request, url);
		return handle(request, env, ctx);
	},
} satisfies ExportedHandler<Env>;
