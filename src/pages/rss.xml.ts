import type { APIRoute } from "astro";
import { siteFeed } from "@/lib/feeds";

// Everything: blog posts and projects, newest first. Posts only: /blog/rss.xml.
export const GET: APIRoute = ({ site }) => siteFeed(site!);
