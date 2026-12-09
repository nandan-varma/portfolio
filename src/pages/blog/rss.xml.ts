import type { APIRoute } from "astro";
import { blogFeed } from "@/lib/feeds";

export const GET: APIRoute = ({ site }) => blogFeed(site!);
