// Which projects lead every list (home, /projects, projects.md and llms.txt), in order.
// Everything else follows, newest first.
export const FEATURED_PROJECTS = ["pushstack", "tallo", "swiftagentkit", "jobmatch", "calendar", "meadows"];

type Sortable = { id: string; data: { date: string } };

export const isFeatured = (project: Sortable) => FEATURED_PROJECTS.includes(project.id);

export function sortProjects<T extends Sortable>(projects: T[]): T[] {
	const rank = (project: T) => {
		const index = FEATURED_PROJECTS.indexOf(project.id);
		return index === -1 ? Number.POSITIVE_INFINITY : index;
	};
	return [...projects].sort((a, b) => rank(a) - rank(b) || Date.parse(b.data.date) - Date.parse(a.data.date));
}