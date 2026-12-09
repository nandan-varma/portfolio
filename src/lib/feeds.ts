import rss from "@astrojs/rss";
import { SITE_TITLE } from "@/consts";
import { getBlogPosts, getProjects } from "@/lib/markdown";

type FeedItem = { title: string; description: string; pubDate: Date; link: string; categories: string[] };

const posts = async (): Promise<FeedItem[]> =>
	(await getBlogPosts()).map((post) => ({
		title: post.data.title,
		description: post.data.description,
		pubDate: new Date(post.data.date),
		link: `/blog/${post.id}`,
		categories: ["blog"],
	}));

const projects = async (): Promise<FeedItem[]> =>
	(await getProjects()).map((project) => ({
		title: project.data.title,
		description: project.data.description,
		pubDate: new Date(project.data.date),
		link: `/projects/${project.id}`,
		categories: ["project"],
	}));

const newestFirst = (items: FeedItem[]) => items.sort((a, b) => b.pubDate.getTime() - a.pubDate.getTime());

export const siteFeed = async (site: URL) =>
	rss({
		title: SITE_TITLE,
		description: "Posts and projects by Nandan Varma",
		site,
		items: newestFirst([...(await posts()), ...(await projects())]),
		customData: "<language>en</language>",
		trailingSlash: false,
	});

export const blogFeed = async (site: URL) =>
	rss({
		title: `Blog | ${SITE_TITLE}`,
		description: "Posts by Nandan Varma",
		site,
		items: newestFirst(await posts()),
		customData: "<language>en</language>",
		trailingSlash: false,
	});
