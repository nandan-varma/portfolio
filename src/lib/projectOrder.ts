// Impressiveness rank, mirrors the tiers in Claude/Resume/Projects.md (T1 > T2 > T3),
// with projects that never made that list ranked below T3 by recency.
// Shared by /projects and the markdown/llms.txt twins so every surface orders alike.
export const impressivenessRank: Record<string, number> = {
	// T1
	"PushStack": 1,
	"ipa-forge": 2,
	"MarsOS": 3,
	"Nemesis": 4,
	"purgeit": 5,
	"Sigrun": 6,
	"Textedit": 7,
	"GitFlow Studio": 8,
	"Meadows Compiler": 9,
	"Fexer": 10,
	"PipeForge": 11,
	"Platex": 12,
	"Atlas": 13,
	// T2
	"Replog": 14,
	"Friday": 15,
	"JobMatch": 16,
	"Calendar SDK": 17,
	"Flagbase": 18,
	"Lost & Found": 19,
	"CronView": 20,
	"Music": 21,
	"Chess Online": 22,
	"Drift": 23,
	"SwiftAgentKit": 24,
	"Font Synthesis": 25,
	"Pluto OS": 26,
	"Neptune": 27,
	// T3
	"Notor": 28,
	"NightShift": 29,
	"Peek": 30,
	"Calendar": 31,
	"Chats": 32,
	"Chain Reaction": 33,
	"OpenBand": 34,
	"Metarics": 35,
	"nandan.fyi": 36,
	// Never made the resume's project list - ranked below T3 by recency
	"Productivity": 37,
	"Handwriting": 38,
	"Puzzles": 39,
	"Podcasts": 40,
	"File Explorer": 41,
	"Bingo": 42,
};

export const sortProjectsByRank = <T extends { data: { title: string } }>(
	projects: T[],
): T[] =>
	[...projects].sort(
		(a, b) =>
			(impressivenessRank[a.data.title] ?? 99) -
			(impressivenessRank[b.data.title] ?? 99),
	);
