// Project order for /projects and the markdown/llms.txt twins, so every surface lists projects the same way.
// Lead order: PushStack, Tallo, SwiftAgentKit, Meadows, crosswind, MarsOS; the rest keep their previous order.
export const impressivenessRank: Record<string, number> = {
	// Lead projects
	"PushStack": 1,
	"Tallo": 2,
	"SwiftAgentKit": 3,
	"Meadows": 4,
	"crosswind": 5,
	"MarsOS": 6,
	// Remaining projects, in their previous order
	"mail": 7,
	"purgeit": 8,
	"Platex": 9,
	"GitFlow Studio": 10,
	"Fexer": 11,
	"Twilight: Warm Display": 12,
	"ipa-forge": 13,
	"Calendar SDK": 14,
	"ponder": 15,
	"Friday": 16,
	"Songs": 17,
	"Textedit": 18,
	"JobMatch": 19,
	"duskrunner": 20,
	"DSA-prep": 21,
	"Sigrun": 22,
	"Nemesis": 23,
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
