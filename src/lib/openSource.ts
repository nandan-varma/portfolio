// Merged upstream pull requests. Titles and merge dates come from GitHub; summaries come from the Projects database.
// A pull request belongs here only after it is merged. Open pull requests are deliberately excluded.

export type MergedPullRequest = {
	repo: string;
	number: number;
	title: string;
	url: string;
	merged: string;
	additions: number;
	deletions: number;
	files: number;
	summary: string;
};

export const mergedPullRequests: MergedPullRequest[] = [
	{
		repo: "apple/swift-openapi-generator",
		number: 971,
		title: "Add a JSON Schema for the configuration file",
		url: "https://github.com/apple/swift-openapi-generator/pull/971",
		merged: "2026-10-14",
		additions: 580,
		deletions: 96,
		files: 45,
		summary:
			"Added Public/openapi-generator-config.schema.json for the generator configuration, including all keys, enums and nested filter and typeOverrides definitions. Added $schema directive lines to the examples and tutorial, docs for editor support, and Test_ConfigJSONSchema to keep the schema in sync with CodingKeys, enums and _UserConfig decoding.",
	},
	{
		repo: "apple/swift-openapi-runtime",
		number: 227,
		title: "Split space escaping configuration into encoding and decoding",
		url: "https://github.com/apple/swift-openapi-runtime/pull/227",
		merged: "2026-10-15",
		additions: 51,
		deletions: 7,
		files: 8,
		summary:
			"Split URICoderConfiguration.spaceEscapingCharacter into encoding (spaceEscapingCharacter) and decoding (spaceUnescapingCharacters with .onlyPercentEncoded and .percentEncodedAndPlus), with updated client and server converters and parser tests for +, %20 and %2B.",
	},
	{
		repo: "apple/swift-openapi-runtime",
		number: 223,
		title: "Decode + as a space in query items",
		url: "https://github.com/apple/swift-openapi-runtime/pull/223",
		merged: "2026-10-16",
		additions: 129,
		deletions: 75,
		files: 7,
		summary:
			"Updated server query decoders to decode unencoded + as a space per OpenAPI 3.2, deprecated QuerySpaceNormalizingMiddleware, added tests and documented the behavior change.",
	},
	{
		repo: "isomorphic-git/isomorphic-git",
		number: 2450,
		title: "fix: peel annotated tags to commits in checkout, branch, merge and commit",
		url: "https://github.com/isomorphic-git/isomorphic-git/pull/2450",
		merged: "2026-10-06",
		additions: 966,
		deletions: 7,
		files: 14,
		summary:
			"Peeled annotated tags to commits in checkout, branch, merge and commit, with tests including submodule variants.",
	},
];

export const openSourceMarkdown = () =>
	[
		"# Open Source",
		"",
		"> Merged upstream pull requests to open-source projects. Open pull requests are not listed.",
		"",
		...mergedPullRequests.flatMap((pr) => [
			`## ${pr.repo} #${pr.number}: ${pr.title}`,
			"",
			`- Pull request: ${pr.url}`,
			`- Merged: ${pr.merged}`,
			`- Size: +${pr.additions} / -${pr.deletions} across ${pr.files} files`,
			"",
			pr.summary,
			"",
		]),
	].join("\n");
