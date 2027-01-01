// Facts about Nandan shown across the site. Keep in step with src/content/resume.md and the resume PDF.

export const profile = {
	name: "Nandan Varma",
	role: "Software engineer",
	location: "Seattle, WA",
	email: "contact@nandan.fyi",
	github: "https://github.com/nandan-varma",
	linkedin: "https://www.linkedin.com/in/nandanvarma/",
	// Shown as a status line in the home page hero. Set to null to hide it.
	availability: "Open to software engineering roles" as string | null,
};

export type ExperienceItem = {
	org: string;
	role: string;
	period: string;
	summary?: string;
	/** Headline results, shown as big numbers on the home page. */
	results?: { value: string; label: string }[];
	/** The post that tells the story; its cover illustrates the role on the home page. */
	post?: string;
	href?: string;
};

export const experience: ExperienceItem[] = [
	{
		org: "Highspot",
		role: "Software Engineering Intern",
		period: "2025",
		summary: "Owned the tool calling and LLM orchestration behind an AI assistant shipped to every customer.",
		// "Halved the time people took to finish tasks" is 2x faster.
		results: [
			{ value: "2×", label: "faster task completion" },
			{ value: "20%", label: "adoption in week one" },
		],
		post: "highspot",
		href: "/blog/highspot",
	},
	{
		org: "Seattle University",
		role: "M.S. Computer Science",
		period: "2026",
	},
	{
		org: "JNTU BVRIT",
		role: "B.Tech. Computer Science & Data Science",
		period: "2024",
	},
];