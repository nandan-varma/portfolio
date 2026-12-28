// Pull requests to other people's projects, counted from GitHub search at build time (static,
// no runtime calls). Own account and own orgs don't count. Set GITHUB_TOKEN to lift the
// unauthenticated search rate limit; a failed lookup fails the build rather than showing a wrong number.
const USER = "nandan-varma";
const OWN_ORGS = ["TheBrosProj", "Metarics"];
const base = `is:pr is:public author:${USER} -user:${USER} ${OWN_ORGS.map((org) => `-org:${org}`).join(" ")}`;

async function count(state: "merged" | "open"): Promise<number> {
	const token = process.env.GITHUB_TOKEN;
	const response = await fetch(`https://api.github.com/search/issues?per_page=1&q=${encodeURIComponent(`${base} is:${state}`)}`, {
		headers: { Accept: "application/vnd.github+json", "User-Agent": "portfolio-build", ...(token && { Authorization: `Bearer ${token}` }) },
	});
	if (!response.ok) throw new Error(`GitHub search for ${state} pull requests failed: ${response.status} ${await response.text()}`);
	const { total_count } = (await response.json()) as { total_count: number };
	return total_count;
}

const [merged, open] = await Promise.all([count("merged"), count("open")]);

export const upstream = {
	merged,
	open,
	/** The same search on GitHub, so the numbers can be checked. */
	href: `https://github.com/pulls?q=${encodeURIComponent(`${base} sort:updated-desc`)}`,
};
