import type { APIRoute } from "astro";
import privacy from "@/content/privacy.md?raw";
import { markdownResponse } from "@/lib/markdown";
import { PRIVACY_DESCRIPTION } from "@/consts";

export const GET: APIRoute = () => markdownResponse(`# Privacy\n\n> ${PRIVACY_DESCRIPTION}\n\n${privacy.trim()}\n`);
