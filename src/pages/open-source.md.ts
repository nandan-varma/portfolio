import type { APIRoute } from "astro";
import { markdownResponse } from "@/lib/markdown";
import { openSourceMarkdown } from "@/lib/openSource";

export const GET: APIRoute = async () => markdownResponse(openSourceMarkdown());
