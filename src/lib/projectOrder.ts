// Project order for /projects and the markdown/llms.txt twins, so every surface lists projects the same way.
// The first 15 are the lead list from the Notion Projects database (tier T1, verified 2026-12-14), in that order.
// Remaining T1 rows follow, then T2, then T3, then older pages that are not in the database.
export const impressivenessRank: Record<string, number> = {
	// Lead T1 projects
	"PushStack": 1,
	"mail": 2,
	"Tallo": 3,
	"purgeit": 4,
	"Platex": 5,
	"crosswind": 6,
	"MarsOS": 7,
	"Meadows": 8,
	"GitFlow Studio": 9,
	"Fexer": 10,
	"Twilight: Warm Display": 11,
	"ipa-forge": 12,
	"Calendar SDK": 13,
	"ponder": 14,
	"Friday": 15,
	// Remaining T1
	"Songs": 16,
	"Textedit": 17,
	"JobMatch": 18,
	"duskrunner": 19,
	"DSA-prep": 20,
	// T2
	"Sigrun": 21,
	"Nemesis": 22,
	"SwiftAgentKit": 23,
	"RepLog": 24,
	"Lost & Found": 25,
	"PipeForge": 26,
	"Flagbase": 27,
	"Atlas": 28,
	"Music": 29,
	"Drift": 30,
	"Notor": 31,
	"CronView": 32,
	"scout": 33,
	"space-buds": 34,
	// T3
	"Metarics": 35,
	"Chat": 36,
	"SwiftLaunch": 37,
	"Peek": 38,
	"Calendar": 39,
	"Chess Online": 40,
	"Chain Reaction": 41,
	"Pluto OS": 42,
	"OpenBand": 43,
	"Font Synthesis": 44,
	"nandan.fyi": 45,
	// Older pages not in the Projects database
	"Productivity": 46,
	"Handwriting": 47,
	"Podcasts": 48,
	"File Explorer": 49,
	"Bingo": 50,
	"Puzzles": 51,
};

export const sortProjectsByRank = <T extends { data: { title: string } }>(
	projects: T[],
): T[] =>
	[...projects].sort(
		(a, b) =>
			(impressivenessRank[a.data.title] ?? 99) -
			(impressivenessRank[b.data.title] ?? 99),
	);
