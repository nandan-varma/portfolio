#!/usr/bin/env node
// Applies the Cloudflare zone rules this site depends on. Idempotent: each run replaces
// the zone's rules in these two phases with exactly the rules below.
//
//   node scripts/cloudflare-zone.mjs            apply
//   node scripts/cloudflare-zone.mjs --dry-run  print what would be sent
//
// Uses the `cf` CLI's login (`cf auth login`). All rules are available on the Free plan.
import { execFileSync } from "node:child_process";

const SITE = "www.nandan.fyi";
const acceptsMarkdown = 'any(http.request.headers["accept"][*] contains "text/markdown")';
const onSite = `http.host eq "${SITE}"`;

const zones = {
	"nandan.fyi": {
		// Agents that ask for markdown get the page's .md twin at the same URL (static, no Worker).
		http_request_transform: [
			{
				description: "Markdown for agents: / -> /index.md",
				expression: `${onSite} and http.request.uri.path eq "/" and ${acceptsMarkdown}`,
				action: "rewrite",
				action_parameters: { uri: { path: { value: "/index.md" } } },
			},
			{
				description: "Markdown for agents: page -> page.md",
				expression:
					`${onSite} and ${acceptsMarkdown} and (` +
					'http.request.uri.path in {"/blog" "/projects" "/contact" "/resume" "/privacy"} or ' +
					'((starts_with(http.request.uri.path, "/blog/") or starts_with(http.request.uri.path, "/projects/")) ' +
					'and not http.request.uri.path contains "." and not ends_with(http.request.uri.path, "/")))',
				action: "rewrite",
				action_parameters: { uri: { path: { expression: 'concat(http.request.uri.path, ".md")' } } },
			},
		],
		http_request_dynamic_redirect: [redirectToSite("nandan.fyi apex -> www", 'http.host eq "nandan.fyi"')],
	},
	"nandanvarma.com": {
		http_request_dynamic_redirect: [
			redirectToSite("nandanvarma.com -> www.nandan.fyi", 'http.host in {"nandanvarma.com" "www.nandanvarma.com"}'),
		],
	},
};

function redirectToSite(description, expression) {
	return {
		description,
		expression,
		action: "redirect",
		action_parameters: {
			from_value: {
				status_code: 308,
				preserve_query_string: true,
				target_url: { expression: `concat("https://${SITE}", http.request.uri.path)` },
			},
		},
	};
}

const dryRun = process.argv.includes("--dry-run");
for (const [zone, phases] of Object.entries(zones)) {
	for (const [phase, rules] of Object.entries(phases)) {
		const args = ["rulesets", "entrypoint", "update", phase, "-z", zone, "--rules", JSON.stringify(rules)];
		if (dryRun) args.push("--dry-run");
		execFileSync("cf", args, { stdio: ["ignore", "ignore", "inherit"] });
		console.log(`${zone} ${phase}: ${rules.length} rule(s) ${dryRun ? "validated" : "applied"}`);
	}
}
